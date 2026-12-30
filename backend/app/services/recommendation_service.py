from typing import Any, Dict, List
from app.database.models import BMIRecord, User


def generate_wellness_recommendations(user: User, latest_bmi: BMIRecord | None) -> Dict[str, Any]:
    profile = user.profile
    sleep_hours = profile.avg_sleep_hours if profile else None
    activity = profile.physical_activity_level if profile else None
    bmi_category = latest_bmi.category if latest_bmi else None

    items: List[Dict[str, str]] = [
        {
            "category": "Sleep Improvement",
            "priority": "focus" if (sleep_hours is not None and sleep_hours < 7) else "general",
            "guidance": (
                f"Your profile lists {sleep_hours} hours of sleep. Most adults benefit from 7–9 hours of consistent, restorative sleep."
                if sleep_hours is not None and sleep_hours < 7
                else "Maintain a regular sleep-wake schedule and limit late-evening screen exposure."
            ),
        },
        {
            "category": "Physical Activity",
            "priority": "focus" if activity == "sedentary" else "general",
            "guidance": (
                "Adding short, low-impact daily walks (15–20 minutes) can support cardiovascular wellness and daily energy."
                if activity == "sedentary"
                else "Continue regular moderate physical activity suited to your mobility and comfort."
            ),
        },
        {
            "category": "Balanced Nutrition",
            "priority": "general",
            "guidance": (
                "Focus on nutrient-dense meals with adequate protein and healthy fats."
                if bmi_category == "Underweight"
                else "Emphasize whole foods, vegetables, fiber, and steady hydration."
            ),
        },
        {
            "category": "Stress Management",
            "priority": "general",
            "guidance": "Practice structured breathing, brief outdoor breaks, and regular social connection.",
        },
        {
            "category": "Professional Support Resources",
            "priority": "support",
            "guidance": "If persistent low mood or sleep disruption affects daily functioning, consult a qualified healthcare or mental health professional.",
        },
    ]

    return {
        "disclaimer": "General educational wellness information only. Not medical advice or depression treatment.",
        "recommendations": items,
    }
