from typing import List
from uuid import UUID
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.database.connection import get_db
from app.database.models import User
from app.schemas.assessment import PHQ9AssessmentResponse, PHQ9SubmitRequest
from app.services.assessment_service import (
    get_assessment_by_id,
    get_assessment_history,
    submit_phq9,
)

router = APIRouter(prefix="/assessments", tags=["Mental Wellness Assessments"])


@router.post("/phq9", response_model=PHQ9AssessmentResponse, status_code=status.HTTP_201_CREATED)
def submit_phq9_assessment(
    payload: PHQ9SubmitRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> PHQ9AssessmentResponse:
    return submit_phq9(db, current_user, payload)


@router.get("/history", response_model=List[PHQ9AssessmentResponse])
def read_assessment_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> List[PHQ9AssessmentResponse]:
    return get_assessment_history(db, current_user)


@router.get("/{assessment_id}", response_model=PHQ9AssessmentResponse)
def read_single_assessment(
    assessment_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> PHQ9AssessmentResponse:
    return get_assessment_by_id(db, current_user, assessment_id)
