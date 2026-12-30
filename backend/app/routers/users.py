from fastapi import APIRouter, Depends, Response, status
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.database.connection import get_db
from app.database.models import ConsentRecord, User
from app.schemas.user import (
    ConsentUpdateRequest,
    UserProfileResponse,
    UserProfileUpdateRequest,
)
from app.services.auth_service import get_profile_response, update_user_profile

router = APIRouter(prefix="/users", tags=["Users & Profile"])


@router.get("/profile", response_model=UserProfileResponse)
def read_profile(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> UserProfileResponse:
    return get_profile_response(db, current_user)


@router.put("/profile", response_model=UserProfileResponse)
def update_profile(
    payload: UserProfileUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> UserProfileResponse:
    return update_user_profile(db, current_user, payload)


@router.post("/consent")
def record_consent(
    payload: ConsentUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, str | bool]:
    record = ConsentRecord(
        user_id=current_user.id,
        consent_type=payload.consent_type,
        consent_version=payload.consent_version,
        granted=payload.granted,
    )
    db.add(record)
    db.commit()
    return {"consent_type": payload.consent_type, "granted": payload.granted}


@router.delete("/account", status_code=status.HTTP_204_NO_CONTENT)
def delete_account(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Response:
    db.delete(current_user)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
