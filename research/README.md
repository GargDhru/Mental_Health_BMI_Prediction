# MindBody AI — ML Research Pipeline (NHANES 2017–2018)

This directory is isolated from the web application runtime until models are trained, evaluated, calibrated, and validated.

## Planned Notebooks
1. `01_data_collection.ipynb` — NHANES 2017–2018 (`BMX_J`, `DPQ_J`, `DEMO_J`, `PAQ_J`, `SLQ_J`)
2. `02_data_understanding.ipynb` — Variable definitions, missingness, survey weights
3. `03_exploratory_data_analysis.ipynb` — Distributions, BMI vs PHQ-9 patterns, subgroup checks
4. `04_data_preprocessing.ipynb` — Merge on `SEQN`, leakage-safe split, imputation
5. `05_feature_engineering.ipynb` — Experiment 1 (no BMI), Experiment 2 (with BMI), Experiment 3 (BMI + interactions)
6. `06_logistic_regression.ipynb`
7. `07_decision_tree.ipynb`
8. `08_random_forest.ipynb`
9. `09_xgboost_and_svm.ipynb`
10. `10_model_comparison.ipynb` — Accuracy, Precision, Recall, F1, ROC-AUC, PR-AUC, Confusion Matrix, Calibration
11. `11_explainable_ai.ipynb` — SHAP global & local explanations
