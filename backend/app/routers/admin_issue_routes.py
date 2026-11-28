
from fastapi import APIRouter, Depends

from app.auth.dependencies import require_admin
from app.schemas.issue_schema import AssignIssueRequest
from app.services.admin_service import assign_issue


router = APIRouter(
    prefix="/api/admin/issues",
    tags=["Admin - Issue Management"]
)


@router.patch("/{issue_id}/assign")
def assign_issue_to_staff(
    issue_id: str,
    assignment: AssignIssueRequest,
    admin: dict = Depends(require_admin)
):
    """Admin: assign or reassign an issue to a Staff member."""

    return assign_issue(
        issue_id=issue_id,
        staff_id=assignment.staff_id,
        admin_id=admin["user_id"]
    )
