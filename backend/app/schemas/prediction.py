from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field


class MLPredictionRequest(BaseModel):
    model_name: str = Field(default="logistic_regression")
    age: Optional[int] = Field(default=None, ge=18, le=120)
    sex: Optional[str] = None
    bmi: Optional[float] = Field(default=None, ge=10, le=80)
    sleep_duration_hours: Optional[float] = Field(default=None, ge=1, le=20)
    physical_activity_level: Optional[str] = None
    education_level: Optional[str] = None
    income_to_poverty_ratio: Optional[float] = Field(default=None, ge=0, le=10)


class MLStatusResponse(BaseModel):
    status: str
    message: str
    supported_models: List[str]
    trained_models_available: bool


class MLPredictionResponse(BaseModel):
    model_name: str
    model_version: Optional[str] = None
    status: str
    message: str
    predicted_probability: Optional[float] = None
    predicted_label: Optional[bool] = None
    sanitized_features: Dict[str, Any] = Field(default_factory=dict)
