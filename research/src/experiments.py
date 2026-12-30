"""
Model training, cross-validation, held-out test evaluation, calibration, and subgroup analysis
for Experiments 1, 2, and 3.
"""

from typing import Any, Dict, List
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.svm import SVC
from sklearn.pipeline import Pipeline
from sklearn.model_selection import StratifiedKFold, cross_validate
from sklearn.metrics import (
    accuracy_score,
    average_precision_score,
    brier_score_loss,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
    roc_auc_score,
)
from xgboost import XGBClassifier

from src.preprocessing import build_preprocessor, get_experiment_columns


def get_candidate_models(random_state: int = 42) -> Dict[str, Any]:
    return {
        "logistic_regression": LogisticRegression(
            max_iter=1000, class_weight="balanced", random_state=random_state
        ),
        "decision_tree": DecisionTreeClassifier(
            max_depth=5, class_weight="balanced", random_state=random_state
        ),
        "random_forest": RandomForestClassifier(
            n_estimators=200, max_depth=8, class_weight="balanced", random_state=random_state
        ),
        "svm": SVC(probability=True, class_weight="balanced", random_state=random_state),
        "xgboost": XGBClassifier(
            n_estimators=200,
            max_depth=4,
            learning_rate=0.05,
            eval_metric="logloss",
            random_state=random_state,
        ),
    }


def evaluate_experiment(
    X_train: pd.DataFrame,
    y_train: pd.Series,
    X_test: pd.DataFrame,
    y_test: pd.Series,
    experiment: int,
) -> pd.DataFrame:
    num_cols, cat_cols = get_experiment_columns(experiment)
    models = get_candidate_models()
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    rows: List[Dict[str, Any]] = []

    for name, estimator in models.items():
        pipe = Pipeline([
            ("prep", build_preprocessor(num_cols, cat_cols)),
            ("model", estimator),
        ])
        cv_res = cross_validate(
            pipe,
            X_train[num_cols + cat_cols],
            y_train,
            cv=cv,
            scoring=["roc_auc", "average_precision", "f1"],
        )

        pipe.fit(X_train[num_cols + cat_cols], y_train)
        probs = pipe.predict_proba(X_test[num_cols + cat_cols])[:, 1]
        preds = pipe.predict(X_test[num_cols + cat_cols])

        rows.append({
            "experiment": experiment,
            "model": name,
            "cv_roc_auc": float(cv_res["test_roc_auc"].mean()),
            "test_accuracy": float(accuracy_score(y_test, preds)),
            "test_precision": float(precision_score(y_test, preds, zero_division=0)),
            "test_recall": float(recall_score(y_test, preds, zero_division=0)),
            "test_f1": float(f1_score(y_test, preds, zero_division=0)),
            "test_roc_auc": float(roc_auc_score(y_test, probs)),
            "test_pr_auc": float(average_precision_score(y_test, probs)),
            "brier_score": float(brier_score_loss(y_test, probs)),
            "confusion_matrix": confusion_matrix(y_test, preds).tolist(),
        })

    return pd.DataFrame(rows)


def evaluate_subgroups(
    fitted_pipeline: Pipeline,
    X_test: pd.DataFrame,
    y_test: pd.Series,
    feature_cols: List[str],
    subgroup_col: str = "sex",
) -> pd.DataFrame:
    """Evaluate ROC-AUC and PR-AUC across demographic subgroups (e.g., sex)."""
    rows = []
    for group_val, idx in X_test.groupby(subgroup_col).groups.items():
        y_sub = y_test.loc[idx]
        if y_sub.nunique() < 2:
            continue
        probs = fitted_pipeline.predict_proba(X_test.loc[idx, feature_cols])[:, 1]
        rows.append({
            subgroup_col: group_val,
            "n": len(y_sub),
            "positive_rate": float(y_sub.mean()),
            "roc_auc": float(roc_auc_score(y_sub, probs)),
            "pr_auc": float(average_precision_score(y_sub, probs)),
        })
    return pd.DataFrame(rows)
