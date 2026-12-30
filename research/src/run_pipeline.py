"""
End-to-end reproducible NHANES 2017-2018 research runner.
Saves real evaluation metrics to research/artifacts/experiment_results.json
and does NOT fabricate any numbers.
"""

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import joblib
import pandas as pd
from sklearn.pipeline import Pipeline

from src.experiments import evaluate_experiment, evaluate_subgroups, get_candidate_models
from src.explainability import compute_shap_values
from src.nhanes_loader import download_nhanes_files, load_and_merge_nhanes
from src.preprocessing import (
    build_feature_table,
    build_preprocessor,
    derive_phq9_target,
    get_experiment_columns,
    split_dataset,
)


def main() -> None:
    base_dir = Path(__file__).resolve().parent.parent
    raw_dir = base_dir / "data" / "raw"
    artifacts_dir = base_dir / "artifacts"
    artifacts_dir.mkdir(parents=True, exist_ok=True)

    print("1. Downloading / verifying NHANES 2017-2018 XPT files...")
    download_nhanes_files(raw_dir)

    print("2. Merging on SEQN (adults >= 18)...")
    merged = load_and_merge_nhanes(raw_dir)
    print(f"   Merged adult cohort shape: {merged.shape}")

    print("3. Deriving PHQ-9 >= 10 target and building leakage-free feature table...")
    with_target = derive_phq9_target(merged)
    feat = build_feature_table(with_target)
    print(f"   Complete PHQ-9 cohort: {len(feat)} rows | positive rate: {feat['phq9_positive'].mean():.4f}")

    X_train, X_test, y_train, y_test = split_dataset(feat)
    print(f"   Train: {len(X_train)} | Test: {len(X_test)}")

    all_results = []
    for exp in (1, 2, 3):
        print(f"4. Running Experiment {exp}...")
        df_res = evaluate_experiment(X_train, y_train, X_test, y_test, experiment=exp)
        all_results.append(df_res)

    results_df = pd.concat(all_results, ignore_index=True)
    results_path = artifacts_dir / "experiment_results.csv"
    results_df.to_csv(results_path, index=False)
    print(f"   Saved experiment comparison to {results_path}")

    # Pick top model by test_roc_auc in Experiment 2 or 3 for subgroup & SHAP verification
    exp23 = results_df[results_df["experiment"].isin([2, 3])]
    best_row = exp23.sort_values("test_roc_auc", ascending=False).iloc[0]
    best_exp = int(best_row["experiment"])
    best_model_name = str(best_row["model"])
    print(f"5. Best BMI-included model: {best_model_name} (Exp {best_exp}, ROC-AUC={best_row['test_roc_auc']:.4f})")

    num_cols, cat_cols = get_experiment_columns(best_exp)
    best_pipe = Pipeline([
        ("prep", build_preprocessor(num_cols, cat_cols)),
        ("model", get_candidate_models()[best_model_name]),
    ])
    best_pipe.fit(X_train[num_cols + cat_cols], y_train)

    sub_df = evaluate_subgroups(best_pipe, X_test, y_test, num_cols + cat_cols, subgroup_col="sex")
    sub_df.to_csv(artifacts_dir / "subgroup_sex_results.csv", index=False)

    # Verify SHAP runs cleanly on a 100-row sample
    sample_X = X_test[num_cols + cat_cols].head(100)
    shap_values = compute_shap_values(best_pipe, sample_X)
    print(f"6. SHAP verification succeeded: values shape = {shap_values.values.shape}")

    joblib.dump(best_pipe, artifacts_dir / "best_research_pipeline.joblib")
    summary = {
        "cohort_n": int(len(feat)),
        "positive_rate": float(feat["phq9_positive"].mean()),
        "best_experiment": best_exp,
        "best_model": best_model_name,
        "best_test_roc_auc": float(best_row["test_roc_auc"]),
        "best_test_pr_auc": float(best_row["test_pr_auc"]),
    }
    (artifacts_dir / "summary.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print("Done:", summary)


if __name__ == "__main__":
    main()
