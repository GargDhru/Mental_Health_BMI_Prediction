import json
from pathlib import Path

nb_dir = Path(__file__).resolve().parent.parent / "notebooks"
nb_dir.mkdir(parents=True, exist_ok=True)

specs = [
    (
        "01_data_collection.ipynb",
        "01 — NHANES 2017–2018 Data Collection",
        "Download official CDC NHANES 2017–2018 XPT files (DEMO_J, BMX_J, DPQ_J, PAQ_J, SLQ_J) and merge on SEQN.",
        'from pathlib import Path\nimport sys; sys.path.append("..")\nfrom src.nhanes_loader import download_nhanes_files, load_and_merge_nhanes\n\nraw_dir = Path("../data/raw")\ndownload_nhanes_files(raw_dir)\ndf = load_and_merge_nhanes(raw_dir)\nprint(df.shape)',
    ),
    (
        "02_data_understanding.ipynb",
        "02 — Data Understanding & Survey Weights",
        "Inspect participant counts, variable definitions, missingness, and NHANES survey design weights (WTMEC2YR, SDMVPSU, SDMVSTRA).",
        'import pandas as pd\n# df[["RIDAGEYR", "RIAGENDR", "BMXBMI", "SLD012", "WTMEC2YR"]].describe()',
    ),
    (
        "03_exploratory_data_analysis.ipynb",
        "03 — Exploratory Data Analysis",
        "Visualize BMI distributions, PHQ-9 score distributions, sleep duration, and bivariate patterns (cross-sectional, non-causal).",
        "import matplotlib.pyplot as plt\nimport seaborn as sns\n# Plot BMI and PHQ-9 distributions",
    ),
    (
        "04_data_preprocessing.ipynb",
        "04 — Leakage-Safe Data Preprocessing",
        "Derive PHQ-9 >= 10 binary target from DPQ010-DPQ090 and split train/test before any imputation or scaling.",
        'import sys; sys.path.append("..")\nfrom src.preprocessing import derive_phq9_target, build_feature_table, split_dataset\n# df_target = derive_phq9_target(df)\n# feat = build_feature_table(df_target)\n# X_train, X_test, y_train, y_test = split_dataset(feat)',
    ),
    (
        "05_feature_engineering.ipynb",
        "05 — Feature Engineering (Experiments 1–3)",
        "Define Experiment 1 (no BMI), Experiment 2 (with BMI), and Experiment 3 (BMI + sleep/age interactions).",
        'import sys; sys.path.append("..")\nfrom src.preprocessing import get_experiment_columns\nfor exp in (1, 2, 3):\n    print(exp, get_experiment_columns(exp))',
    ),
    (
        "06_logistic_regression.ipynb",
        "06 — Logistic Regression Baseline",
        "Train and cross-validate class-weighted Logistic Regression across Experiments 1–3.",
        'import sys; sys.path.append("..")\nfrom src.experiments import get_candidate_models\nprint(get_candidate_models()["logistic_regression"])',
    ),
    (
        "07_decision_tree.ipynb",
        "07 — Decision Tree Baseline",
        "Train and evaluate depth-constrained Decision Tree across Experiments 1–3.",
        'import sys; sys.path.append("..")\nfrom src.experiments import get_candidate_models\nprint(get_candidate_models()["decision_tree"])',
    ),
    (
        "08_random_forest.ipynb",
        "08 — Random Forest Benchmark",
        "Train and evaluate Random Forest across Experiments 1–3.",
        'import sys; sys.path.append("..")\nfrom src.experiments import get_candidate_models\nprint(get_candidate_models()["random_forest"])',
    ),
    (
        "09_xgboost_and_svm.ipynb",
        "09 — XGBoost & SVM Models",
        "Train and evaluate XGBoost and RBF-kernel SVM across Experiments 1–3.",
        'import sys; sys.path.append("..")\nfrom src.experiments import get_candidate_models\nmodels = get_candidate_models()\nprint(models["svm"], models["xgboost"])',
    ),
    (
        "10_model_comparison.ipynb",
        "10 — Model Comparison, Calibration & Subgroups",
        "Compare all 5 models across Experiments 1–3 using Accuracy, Precision, Recall, F1, ROC-AUC, PR-AUC, Brier Score, Confusion Matrix, and sex subgroups.",
        'import sys; sys.path.append("..")\nfrom src.experiments import evaluate_experiment, evaluate_subgroups',
    ),
    (
        "11_explainable_ai.ipynb",
        "11 — Explainable AI (SHAP)",
        "Compute global and local SHAP attributions for BMI, sleep, physical activity, and demographic features on the top-performing validated pipeline.",
        'import sys; sys.path.append("..")\nfrom src.explainability import compute_shap_values',
    ),
]

for fname, title, desc, code in specs:
    nb = {
        "cells": [
            {
                "cell_type": "markdown",
                "metadata": {},
                "source": [
                    f"# {title}\n\n{desc}\n\n> **Research Rule**: Never use PHQ-9 item responses as input features. Do not claim causality from cross-sectional NHANES data."
                ],
            },
            {
                "cell_type": "code",
                "execution_count": None,
                "metadata": {},
                "outputs": [],
                "source": code.splitlines(True),
            },
        ],
        "metadata": {
            "kernelspec": {"display_name": "Python 3", "language": "python", "name": "python3"},
            "language_info": {"name": "python"},
        },
        "nbformat": 4,
        "nbformat_minor": 5,
    }
    (nb_dir / fname).write_text(json.dumps(nb, indent=2), encoding="utf-8")

print(f"Generated {len(specs)} notebooks in {nb_dir}")
