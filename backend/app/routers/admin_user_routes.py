
from fastapi import APIRouter, Depends

from app.auth.dependencies import require_admin
from app.schemas.user_schema import (
    UserResponse,
    UserRoleUpdate,
    UserFlagUpdate
)
from app.services.admin_service import (
    list_users,
    list_staff,
    change_user_role,
    flag_user
)


router = APIRouter(
    prefix="/api/admin/users",
    tags=["Admin - User Management"]
)


@router.get(
    "/",
    response_model=list[UserResponse]
)
def get_all_users(
    admin: dict = Depends(require_admin)
):
    """Admin: retrieve all registered users."""

    return list_users()

@router.get("/staff")
def get_staff_members(
    admin: dict = Depends(require_admin)
):
    """Admin: retrieve active Staff accounts."""

    return list_staff()

@router.patch(
    "/{user_id}/role",
    response_model=UserResponse
)
def update_user_role(
    user_id: str,
    role_data: UserRoleUpdate,
    admin: dict = Depends(require_admin)
):
    """Admin: change a user's role."""

    return change_user_role(
        user_id=user_id,
        role=role_data.role
    )


@router.patch(
    "/{user_id}/flag",
    response_model=UserResponse
)
def update_user_flag(
    user_id: str,
    flag_data: UserFlagUpdate,
    admin: dict = Depends(require_admin)
):
    """Admin: flag or unflag a user."""

    return flag_user(
        user_id=user_id,
        is_flagged=flag_data.is_flagged
    )
