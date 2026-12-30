from typing import Any, Dict


# Allowed demographic, anthropometric, and lifestyle features (strictly NO PHQ-9 items).
ALLOWED_RESEARCH_FEATURES = (
    "age",
    "sex",
    "bmi",
    "sleep_duration_hours",
    "physical_activity_level",
    "education_level",
    "income_to_poverty_ratio",
)


def validate_no_target_leakage(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Filter input payload to approved non-PHQ-9 features to prevent target leakage."""
    return {k: payload[k] for k in ALLOWED_RESEARCH_FEATURES if k in payload}
