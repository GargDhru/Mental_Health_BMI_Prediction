from typing import Any, Dict
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.database.connection import get_db
from app.database.models import BMIRecord, MentalHealthAssessment, User
from app.ml.model_loader import get_model_status
from app.services.assessment_service import _to_response as assessment_to_response
from app.services.bmi_service import _to_response as bmi_to_response
from app.services.recommendation_service import generate_wellness_recommendations

router = APIRouter(tags=["Dashboard & Recommendations"])


@router.get("/dashboard/summary")
def get_dashboard_summary(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Dict[str, Any]:
    bmi_records = (
        db.query(BMIRecord)
        .filter(BMIRecord.user_id == current_user.id)
        .order_by(BMIRecord.recorded_at.desc())
        .limit(10)
        .all()
    )
    assessments = (
        db.query(MentalHealthAssessment)
        .filter(MentalHealthAssessment.user_id == current_user.id)
        .order_by(MentalHealthAssessment.completed_at.desc())
        .limit(5)
        .all()
    )
    profile = current_user.profile
    return {
        "first_name": profile.first_name if profile else "",
        "latest_bmi": bmi_to_response(bmi_records[0]) if bmi_records else None,
        "bmi_history": [bmi_to_response(r) for r in bmi_records],
        "latest_assessment": assessment_to_response(assessments[0]) if assessments else None,
        "assessment_history": [assessment_to_response(a) for a in assessments],
        "avg_sleep_hours": profile.avg_sleep_hours if profile else None,
        "physical_activity_level": profile.physical_activity_level if profile else None,
        "exercise_frequency": profile.exercise_frequency if profile else None,
        "ml_status": get_model_status(),
    }


@router.get("/recommendations")
def get_recommendations(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Dict[str, Any]:
    latest_bmi = (
        db.query(BMIRecord)
        .filter(BMIRecord.user_id == current_user.id)
        .order_by(BMIRecord.recorded_at.desc())
        .first()
    )
    return generate_wellness_recommendations(current_user, latest_bmi)
