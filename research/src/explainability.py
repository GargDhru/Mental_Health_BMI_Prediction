"""
SHAP Explainable AI utility for fitted research pipelines.
"""

import shap
import pandas as pd
from sklearn.pipeline import Pipeline


def compute_shap_values(fitted_pipeline: Pipeline, X_sample: pd.DataFrame):
    """Compute SHAP values on transformed features for a fitted sklearn Pipeline."""
    prep = fitted_pipeline.named_steps["prep"]
    model = fitted_pipeline.named_steps["model"]
    X_transformed = prep.transform(X_sample)
    if hasattr(X_transformed, "toarray"):
        X_transformed = X_transformed.toarray()
    feature_names = prep.get_feature_names_out()

    explainer = shap.Explainer(model, X_transformed, feature_names=feature_names)
    return explainer(X_transformed)
