"""
Leakage-safe preprocessing & feature engineering for NHANES 2017-2018.
CRITICAL: DPQ010-DPQ090 are used ONLY to derive target `phq9_positive` (PHQ-9 >= 10)
and are strictly excluded from all feature sets.
"""

from typing import List, Tuple
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

DPQ_ITEMS: List[str] = [f"DPQ0{i}0" for i in range(1, 10)]

BASE_NUMERIC_FEATURES = ["age", "sleep_hours", "income_poverty_ratio"]
BASE_CATEGORICAL_FEATURES = ["sex", "education_level", "vigorous_work_activity", "moderate_recreation"]
BMI_FEATURE = ["bmi"]


def derive_phq9_target(df: pd.DataFrame) -> pd.DataFrame:
    """Compute PHQ-9 total score (0-27) and binary target (PHQ-9 >= 10), dropping invalid codes (7, 9)."""
    out = df.copy()
    for col in DPQ_ITEMS:
        if col in out.columns:
            out.loc[out[col].isin([7, 9]), col] = np.nan

    out = out.dropna(subset=DPQ_ITEMS).copy()
    out["phq9_total"] = out[DPQ_ITEMS].sum(axis=1)
    out["phq9_positive"] = (out["phq9_total"] >= 10).astype(int)
    return out


def build_feature_table(df: pd.DataFrame) -> pd.DataFrame:
    """Map raw NHANES variables to clean, leakage-free modeling features."""
    feat = pd.DataFrame(index=df.index)
    feat["age"] = df.get("RIDAGEYR")
    feat["sex"] = df.get("RIAGENDR").map({1: "male", 2: "female"})
    feat["bmi"] = df.get("BMXBMI")
    feat["sleep_hours"] = df.get("SLD012")
    feat["income_poverty_ratio"] = df.get("INDFMPIR")
    feat["education_level"] = df.get("DMDEDUC2").where(~df.get("DMDEDUC2").isin([7, 9]))
    feat["vigorous_work_activity"] = df.get("PAQ605").where(~df.get("PAQ605").isin([7, 9]))
    feat["moderate_recreation"] = df.get("PAQ665").where(~df.get("PAQ665").isin([7, 9]))

    # Experiment 3 interaction terms
    feat["bmi_x_sleep"] = feat["bmi"] * feat["sleep_hours"]
    feat["bmi_x_age"] = feat["bmi"] * feat["age"]

    feat["phq9_positive"] = df["phq9_positive"]
    return feat


def get_experiment_columns(experiment: int) -> Tuple[List[str], List[str]]:
    """
    Experiment 1: Without BMI
    Experiment 2: With BMI
    Experiment 3: With BMI + selected interactions
    """
    if experiment == 1:
        return BASE_NUMERIC_FEATURES, BASE_CATEGORICAL_FEATURES
    if experiment == 2:
        return BASE_NUMERIC_FEATURES + BMI_FEATURE, BASE_CATEGORICAL_FEATURES
    if experiment == 3:
        return BASE_NUMERIC_FEATURES + BMI_FEATURE + ["bmi_x_sleep", "bmi_x_age"], BASE_CATEGORICAL_FEATURES
    raise ValueError("experiment must be 1, 2, or 3")


def build_preprocessor(numeric_cols: List[str], categorical_cols: List[str]) -> ColumnTransformer:
    """Create leakage-safe ColumnTransformer (fit only inside CV / training split)."""
    num_pipe = Pipeline([
        ("imputer", SimpleImputer(strategy="median")),
        ("scaler", StandardScaler()),
    ])
    cat_pipe = Pipeline([
        ("imputer", SimpleImputer(strategy="most_frequent")),
        ("encoder", OneHotEncoder(handle_unknown="ignore")),
    ])
    return ColumnTransformer([
        ("num", num_pipe, numeric_cols),
        ("cat", cat_pipe, categorical_cols),
    ])


def split_dataset(df: pd.DataFrame, test_size: float = 0.2, random_state: int = 42):
    """Stratified train/test split before any imputation or scaling."""
    X = df.drop(columns=["phq9_positive"])
    y = df["phq9_positive"]
    return train_test_split(X, y, test_size=test_size, stratify=y, random_state=random_state)
