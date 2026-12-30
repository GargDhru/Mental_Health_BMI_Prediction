import csv
import json
from pathlib import Path
from typing import Any, Dict, List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.database.connection import get_db
from app.database.models import User
from app.ml.explainability import get_explanation_placeholder
from app.schemas.prediction import MLPredictionRequest, MLPredictionResponse, MLStatusResponse
from app.services.prediction_service import evaluate_prediction_placeholder, get_ml_status

router = APIRouter(prefix="/predictions", tags=["ML Research Layer"])

RESEARCH_ARTIFACTS_DIR = Path(__file__).resolve().parents[3] / "research" / "artifacts"


@router.get("/status", response_model=MLStatusResponse)
def read_ml_status() -> MLStatusResponse:
    return get_ml_status()


@router.get("/research-summary")
def read_research_summary() -> Dict[str, Any]:
    """Return real NHANES 2017-2018 benchmark artifacts if present; never fabricate metrics."""
    summary_file = RESEARCH_ARTIFACTS_DIR / "summary.json"
    results_file = RESEARCH_ARTIFACTS_DIR / "experiment_results.csv"

    if not summary_file.exists() or not results_file.exists():
        return {
            "available": False,
            "message": "ML model integration is pending research validation.",
            "experiments": [],
        }

    summary = json.loads(summary_file.read_text(encoding="utf-8"))
    with results_file.open("r", encoding="utf-8") as f:
        experiments: List[Dict[str, Any]] = list(csv.DictReader(f))

    return {
        "available": True,
        "dataset": "NHANES 2017-2018 (Adult >= 18, Complete PHQ-9)",
        "caveat": "Cross-sectional research benchmark only; does not establish causality or clinical diagnosis.",
        "summary": summary,
        "experiments": experiments,
    }


@router.post("/evaluate", response_model=MLPredictionResponse)
def evaluate_ml_placeholder(
    payload: MLPredictionRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> MLPredictionResponse:
    return evaluate_prediction_placeholder(db, current_user, payload)


@router.get("/explainability/{model_name}")
def read_explainability_placeholder(
    model_name: str,
    current_user: User = Depends(get_current_user),
) -> Dict[str, Any]:
    return get_explanation_placeholder(model_name)
