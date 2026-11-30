from fastapi import APIRouter, Depends, status

from app.schemas.user_schema import (
    UserRegister,
    UserProfileUpdate,
    UserResponse
)

from app.services.user_service import (
    register_user,
    get_user_by_id,
    update_user_profile
)

from app.auth.dependencies import get_current_user


router = APIRouter(
    prefix="/api/users",
    tags=["Users"]
)


@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED
)
def register(user_data: UserRegister):
    """Register a new Reporter account."""

    return register_user(
        name=user_data.name,
        email=user_data.email,
        password=user_data.password
    )


@router.get(
    "/me",
    response_model=UserResponse
)
def get_my_profile(
    current_user: dict = Depends(get_current_user)
):
    """Get the currently logged-in user's profile."""

    user = get_user_by_id(current_user["user_id"])

    if not user:
        from fastapi import HTTPException

        raise HTTPException(
            status_code=404,
            detail="User not found."
        )

    return user


@router.patch(
    "/me",
    response_model=UserResponse
)
def update_my_profile(
    user_data: UserProfileUpdate,
    current_user: dict = Depends(get_current_user)
):
    """Update the currently logged-in user's profile."""

    return update_user_profile(
        user_id=current_user["user_id"],
        name=user_data.name,
        email=str(user_data.email) if user_data.email else None
    )