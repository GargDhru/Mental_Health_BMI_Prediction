from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, Field


class BMICalculateRequest(BaseModel):
    height_cm: float = Field(..., ge=50, le=260, description="Height in centimeters")
    weight_kg: float = Field(..., ge=20, le=400, description="Weight in kilograms")


class BMIRecordResponse(BaseModel):
    id: UUID
    height_cm: float
    weight_kg: float
    bmi_value: float
    category: str
    tone: str
    interpretation: str
    disclaimer: str
    recorded_at: datetime
