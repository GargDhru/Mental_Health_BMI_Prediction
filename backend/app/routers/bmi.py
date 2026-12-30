from typing import List
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.database.connection import get_db
from app.database.models import User
from app.schemas.bmi import BMICalculateRequest, BMIRecordResponse
from app.services.bmi_service import create_bmi_record, get_bmi_history

router = APIRouter(prefix="/bmi", tags=["BMI Analysis"])


@router.post("/calculate", response_model=BMIRecordResponse, status_code=status.HTTP_201_CREATED)
def calculate_and_save_bmi(
    payload: BMICalculateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> BMIRecordResponse:
    return create_bmi_record(db, current_user, payload)


@router.get("/history", response_model=List[BMIRecordResponse])
def read_bmi_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> List[BMIRecordResponse]:
    return get_bmi_history(db, current_user)
