from datetime import date
from typing import Optional
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.security import create_access_token, hash_password, verify_password
from app.database.models import ConsentRecord, User, UserProfile
from app.schemas.user import (
    TokenResponse,
    UserLoginRequest,
    UserProfileResponse,
    UserProfileUpdateRequest,
    UserRegisterRequest,
    UserSummary,
)


def calculate_age(dob: Optional[date]) -> Optional[int]:
    if dob is None:
        return None
    today = date.today()
    years = today.year - dob.year - ((today.month, today.day) < (dob.month, dob.day))
    return years if years >= 0 else None


def register_user(db: Session, payload: UserRegisterRequest) -> TokenResponse:
    if not payload.consent_granted:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Informed consent is required to register.",
        )

    normalized_email = payload.email.strip().lower()
    existing = db.query(User).filter(User.email == normalized_email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    user = User(
        email=normalized_email,
        password_hash=hash_password(payload.password),
        is_active=True,
    )
    db.add(user)
    db.flush()

    profile = UserProfile(
        user_id=user.id,
        first_name=payload.first_name.strip(),
        last_name=payload.last_name.strip(),
    )
    consent = ConsentRecord(
        user_id=user.id,
        consent_type="wellness_platform",
        consent_version="1.0",
        granted=True,
    )
    db.add(profile)
    db.add(consent)
    db.commit()
    db.refresh(user)

    token = create_access_token(subject=str(user.id))
    return TokenResponse(
        access_token=token,
        user=UserSummary(
            id=user.id,
            email=user.email,
            first_name=profile.first_name,
            last_name=profile.last_name,
            created_at=user.created_at,
        ),
    )


def authenticate_user(db: Session, payload: UserLoginRequest) -> TokenResponse:
    normalized_email = payload.email.strip().lower()
    user = db.query(User).filter(User.email == normalized_email, User.is_active.is_(True)).first()
    if user is None or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    profile = user.profile
    token = create_access_token(subject=str(user.id))
    return TokenResponse(
        access_token=token,
        user=UserSummary(
            id=user.id,
            email=user.email,
            first_name=profile.first_name if profile else "",
            last_name=profile.last_name if profile else "",
            created_at=user.created_at,
        ),
    )


def get_profile_response(db: Session, user: User) -> UserProfileResponse:
    profile = user.profile
    if profile is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Profile not found.")

    socio_consent = (
        db.query(ConsentRecord)
        .filter(
            ConsentRecord.user_id == user.id,
            ConsentRecord.consent_type == "socioeconomic_data",
        )
        .order_by(ConsentRecord.granted_at.desc())
        .first()
    )

    return UserProfileResponse(
        first_name=profile.first_name,
        last_name=profile.last_name,
        date_of_birth=profile.date_of_birth,
        calculated_age=calculate_age(profile.date_of_birth),
        sex=profile.sex,
        height_cm=profile.height_cm,
        weight_kg=profile.weight_kg,
        avg_sleep_hours=profile.avg_sleep_hours,
        physical_activity_level=profile.physical_activity_level,
        exercise_frequency=profile.exercise_frequency,
        education_level=profile.education_level,
        income_category=profile.income_category,
        socioeconomic_opt_in=bool(socio_consent and socio_consent.granted),
    )


def update_user_profile(
    db: Session, user: User, payload: UserProfileUpdateRequest
) -> UserProfileResponse:
    profile = user.profile
    if profile is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Profile not found.")

    update_data = payload.model_dump(exclude_unset=True)
    socio_opt_in = update_data.pop("socioeconomic_opt_in", None)

    if socio_opt_in is not None:
        db.add(
            ConsentRecord(
                user_id=user.id,
                consent_type="socioeconomic_data",
                consent_version="1.0",
                granted=bool(socio_opt_in),
            )
        )
        if not socio_opt_in:
            update_data["education_level"] = None
            update_data["income_category"] = None

    for key, value in update_data.items():
        setattr(profile, key, value)

    db.commit()
    db.refresh(profile)
    return get_profile_response(db, user)
