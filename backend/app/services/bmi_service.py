from typing import List, Tuple
from sqlalchemy.orm import Session

from app.database.models import BMIRecord, User
from app.schemas.bmi import BMICalculateRequest, BMIRecordResponse

BMI_DISCLAIMER = (
    "Adult BMI thresholds (<18.5, 18.5-24.9, 25.0-29.9, >=30.0) are not suitable for "
    "children and adolescents. BMI is a screening measure, not a complete clinical assessment."
)


def classify_adult_bmi(bmi: float) -> Tuple[str, str, str]:
    if bmi < 18.5:
        return (
            "Underweight",
            "warning",
            "BMI is below 18.5 kg/m². Consider discussing nutritional adequacy with a healthcare professional.",
        )
    if bmi < 25.0:
        return (
            "Normal weight",
            "success",
            "BMI is within the standard adult reference range (18.5–24.9 kg/m²).",
        )
    if bmi < 30.0:
        return (
            "Overweight",
            "warning",
            "BMI is in the 25.0–29.9 kg/m² range. BMI does not distinguish muscle mass from fat mass.",
        )
    return (
        "Obesity",
        "danger",
        "BMI is 30.0 kg/m² or above. A qualified healthcare provider can offer an individual health assessment.",
    )


def _to_response(record: BMIRecord) -> BMIRecordResponse:
    category, tone, interpretation = classify_adult_bmi(record.bmi_value)
    return BMIRecordResponse(
        id=record.id,
        height_cm=record.height_cm,
        weight_kg=record.weight_kg,
        bmi_value=record.bmi_value,
        category=category,
        tone=tone,
        interpretation=interpretation,
        disclaimer=BMI_DISCLAIMER,
        recorded_at=record.recorded_at,
    )


def create_bmi_record(db: Session, user: User, payload: BMICalculateRequest) -> BMIRecordResponse:
    height_m = payload.height_cm / 100.0
    bmi_value = round(payload.weight_kg / (height_m * height_m), 1)
    category, _, _ = classify_adult_bmi(bmi_value)

    record = BMIRecord(
        user_id=user.id,
        height_cm=payload.height_cm,
        weight_kg=payload.weight_kg,
        bmi_value=bmi_value,
        category=category,
    )
    db.add(record)

    if user.profile is not None:
        user.profile.height_cm = payload.height_cm
        user.profile.weight_kg = payload.weight_kg

    db.commit()
    db.refresh(record)
    return _to_response(record)


def get_bmi_history(db: Session, user: User) -> List[BMIRecordResponse]:
    records = (
        db.query(BMIRecord)
        .filter(BMIRecord.user_id == user.id)
        .order_by(BMIRecord.recorded_at.desc())
        .all()
    )
    return [_to_response(r) for r in records]
