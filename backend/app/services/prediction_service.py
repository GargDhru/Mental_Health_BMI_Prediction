from sqlalchemy.orm import Session

from app.database.models import MLPrediction, User
from app.ml.model_loader import SUPPORTED_MODELS, get_model_status
from app.ml.predictor import ResearchPredictor
from app.ml.preprocessing import validate_no_target_leakage
from app.schemas.prediction import MLPredictionRequest, MLPredictionResponse, MLStatusResponse

predictor = ResearchPredictor()


def get_ml_status() -> MLStatusResponse:
    return MLStatusResponse(**get_model_status())


def evaluate_prediction_placeholder(
    db: Session, user: User, payload: MLPredictionRequest
) -> MLPredictionResponse:
    model_name = payload.model_name if payload.model_name in SUPPORTED_MODELS else "logistic_regression"
    sanitized = validate_no_target_leakage(payload.model_dump(exclude_none=True))
    result = predictor.predict(sanitized, model_name=model_name)

    db.add(
        MLPrediction(
            user_id=user.id,
            model_name=model_name,
            model_version=None,
            status=result["status"],
            predicted_probability=None,
            predicted_label=None,
            feature_snapshot=sanitized,
            explanation_payload=None,
        )
    )
    db.commit()

    return MLPredictionResponse(
        model_name=model_name,
        model_version=None,
        status=result["status"],
        message=result["message"],
        predicted_probability=None,
        predicted_label=None,
        sanitized_features=sanitized,
    )
