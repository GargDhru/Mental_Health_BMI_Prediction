from typing import List, Tuple
from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.database.models import AssessmentResponse, MentalHealthAssessment, User
from app.schemas.assessment import PHQ9AssessmentResponse, PHQ9SubmitRequest

PHQ9_DISCLAIMER = (
    "PHQ-9 is a screening tool and does not provide a clinical diagnosis. "
    "If you are experiencing severe distress or thoughts of self-harm, seek professional support immediately."
)


def classify_phq9_severity(total_score: int) -> Tuple[str, str, str]:
    if total_score <= 4:
        return (
            "Minimal",
            "success",
            "Scores of 0–4 suggest minimal depressive symptoms on this screening questionnaire.",
        )
    if total_score <= 9:
        return (
            "Mild",
            "info",
            "Scores of 5–9 suggest mild depressive symptoms. Monitoring wellness habits can be helpful.",
        )
    if total_score <= 14:
        return (
            "Moderate",
            "warning",
            "Scores of 10–14 suggest moderate depressive symptoms. Consider speaking with a healthcare professional.",
        )
    if total_score <= 19:
        return (
            "Moderately severe",
            "danger",
            "Scores of 15–19 suggest moderately severe depressive symptoms. Please reach out to a qualified professional.",
        )
    return (
        "Severe",
        "danger",
        "Scores of 20–27 suggest severe depressive symptoms. Please seek professional support promptly.",
    )


def _to_response(assessment: MentalHealthAssessment) -> PHQ9AssessmentResponse:
    ordered = sorted(assessment.responses, key=lambda r: r.question_number)
    values = [r.response_value for r in ordered]
    severity_band, tone, interpretation = classify_phq9_severity(assessment.total_score)
    has_self_harm_flag = len(values) == 9 and values[8] > 0
    return PHQ9AssessmentResponse(
        id=assessment.id,
        assessment_type=assessment.assessment_type,
        total_score=assessment.total_score,
        severity_band=severity_band,
        tone=tone,
        screening_positive=assessment.screening_positive,
        has_self_harm_flag=has_self_harm_flag,
        interpretation=interpretation,
        disclaimer=PHQ9_DISCLAIMER,
        responses=values,
        completed_at=assessment.completed_at,
    )


def submit_phq9(db: Session, user: User, payload: PHQ9SubmitRequest) -> PHQ9AssessmentResponse:
    if any(val < 0 or val > 3 for val in payload.responses):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Each PHQ-9 response must be an integer between 0 and 3.",
        )

    total_score = sum(payload.responses)
    severity_band, _, _ = classify_phq9_severity(total_score)

    assessment = MentalHealthAssessment(
        user_id=user.id,
        assessment_type="PHQ-9",
        total_score=total_score,
        severity_band=severity_band,
        screening_positive=total_score >= 10,
    )
    db.add(assessment)
    db.flush()

    for idx, val in enumerate(payload.responses, start=1):
        db.add(
            AssessmentResponse(
                assessment_id=assessment.id,
                question_number=idx,
                response_value=val,
            )
        )

    db.commit()
    db.refresh(assessment)
    return _to_response(assessment)


def get_assessment_history(db: Session, user: User) -> List[PHQ9AssessmentResponse]:
    items = (
        db.query(MentalHealthAssessment)
        .filter(MentalHealthAssessment.user_id == user.id)
        .order_by(MentalHealthAssessment.completed_at.desc())
        .all()
    )
    return [_to_response(item) for item in items]


def get_assessment_by_id(
    db: Session, user: User, assessment_id: UUID
) -> PHQ9AssessmentResponse:
    item = (
        db.query(MentalHealthAssessment)
        .filter(
            MentalHealthAssessment.id == assessment_id,
            MentalHealthAssessment.user_id == user.id,
        )
        .first()
    )
    if item is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Assessment not found.")
    return _to_response(item)
