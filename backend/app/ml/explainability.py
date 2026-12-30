from typing import Any, Dict


def get_explanation_placeholder(model_name: str) -> Dict[str, Any]:
    """Return an honest placeholder until SHAP explainability is backed by validated models."""
    return {
        "model_name": model_name,
        "status": "pending_research_validation",
        "message": "ML model integration is pending research validation.",
        "feature_contributions": [],
    }
