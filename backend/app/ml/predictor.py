from typing import Any, Dict
from app.ml.model_loader import get_model_status


class ResearchPredictor:
    """Placeholder interface for future NHANES-trained depression screening models."""

    def predict(self, features: Dict[str, Any], model_name: str = "logistic_regression") -> Dict[str, Any]:
        status = get_model_status()
        return {
            "model_name": model_name,
            "model_version": None,
            "status": status["status"],
            "message": status["message"],
            "predicted_probability": None,
            "predicted_label": None,
        }
