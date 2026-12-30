from datetime import date, datetime
from typing import Optional
from uuid import UUID

from pydantic import BaseModel, EmailStr, Field


class UserRegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128)
    first_name: str = Field(..., min_length=1, max_length=100)
    last_name: str = Field(..., min_length=1, max_length=100)
    consent_granted: bool = Field(..., description="Informed consent must be granted.")


class UserLoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1, max_length=128)


class UserSummary(BaseModel):
    id: UUID
    email: EmailStr
    first_name: str
    last_name: str
    created_at: datetime


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserSummary


class UserProfileResponse(BaseModel):
    first_name: str
    last_name: str
    date_of_birth: Optional[date] = None
    calculated_age: Optional[int] = None
    sex: Optional[str] = None
    height_cm: Optional[float] = None
    weight_kg: Optional[float] = None
    avg_sleep_hours: Optional[float] = None
    physical_activity_level: Optional[str] = None
    exercise_frequency: Optional[str] = None
    education_level: Optional[str] = None
    income_category: Optional[str] = None
    socioeconomic_opt_in: bool = False


class UserProfileUpdateRequest(BaseModel):
    first_name: Optional[str] = Field(default=None, min_length=1, max_length=100)
    last_name: Optional[str] = Field(default=None, min_length=1, max_length=100)
    date_of_birth: Optional[date] = None
    sex: Optional[str] = Field(default=None, max_length=20)
    height_cm: Optional[float] = Field(default=None, ge=50, le=260)
    weight_kg: Optional[float] = Field(default=None, ge=20, le=400)
    avg_sleep_hours: Optional[float] = Field(default=None, ge=1, le=20)
    physical_activity_level: Optional[str] = Field(default=None, max_length=50)
    exercise_frequency: Optional[str] = Field(default=None, max_length=50)
    education_level: Optional[str] = Field(default=None, max_length=80)
    income_category: Optional[str] = Field(default=None, max_length=80)
    socioeconomic_opt_in: Optional[bool] = None


class ConsentUpdateRequest(BaseModel):
    consent_type: str = Field(..., min_length=2, max_length=60)
    granted: bool
    consent_version: str = Field(default="1.0", max_length=20)
