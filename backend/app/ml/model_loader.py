from typing import Any, Dict, List


SUPPORTED_MODELS: List[str] = [
    "logistic_regression",
    "decision_tree",
    "random_forest",
    "svm",
    "xgboost",
]


def get_model_status() -> Dict[str, Any]:
    """Return honest validation status for the ML prediction layer."""
    return {
        "status": "pending_research_validation",
        "message": "ML model integration is pending research validation.",
        "supported_models": SUPPORTED_MODELS,
        "trained_models_available": False,
    }
