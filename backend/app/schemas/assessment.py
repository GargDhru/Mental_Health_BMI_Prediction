from datetime import datetime
from typing import List
from uuid import UUID

from pydantic import BaseModel, Field


class PHQ9SubmitRequest(BaseModel):
    responses: List[int] = Field(
        ...,
        min_length=9,
        max_length=9,
        description="Nine PHQ-9 item scores, each between 0 and 3.",
    )


class PHQ9AssessmentResponse(BaseModel):
    id: UUID
    assessment_type: str
    total_score: int
    severity_band: str
    tone: str
    screening_positive: bool
    has_self_harm_flag: bool
    interpretation: str
    disclaimer: str
    responses: List[int]
    completed_at: datetime
