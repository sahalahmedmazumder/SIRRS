
from datetime import datetime, timezone

from boto3.dynamodb.conditions import Attr
from botocore.exceptions import ClientError
from fastapi import HTTPException

from app.database.dynamodb import table, user_table
from app.services.user_service import get_user_by_id


def list_users():
    """Retrieve all user profiles from the user table."""

    response = user_table.scan(
        FilterExpression=Attr("SK").eq("PROFILE")
    )

    users = response.get("Items", [])

    while response.get("LastEvaluatedKey"):
        response = user_table.scan(
            FilterExpression=Attr("SK").eq("PROFILE"),
            ExclusiveStartKey=response["LastEvaluatedKey"]
        )
        users.extend(response.get("Items", []))

    return [
        {
            "user_id": user["user_id"],
            "name": user["name"],
            "email": user["email"],
            "role": user["role"],
            "is_flagged": user.get("is_flagged", False)
        }
        for user in users
    ]


def list_staff():
    """Retrieve all active Staff accounts."""

    return [
        user for user in list_users()
        if user["role"] == "Staff" and not user["is_flagged"]
    ]


def change_user_role(user_id: str, role: str):
    """Change a user's role."""

    allowed_roles = ["Reporter", "Staff"]

    if role not in allowed_roles:
        raise HTTPException(
            status_code=400,
            detail="Invalid user role."
        )

    user = get_user_by_id(user_id)

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found."
        )

    if user["role"] == "Admin":
        raise HTTPException(
            status_code=400,
            detail="Admin account role cannot be changed here."
        )

    user_table.update_item(
        Key={
            "PK": f"USER#{user_id}",
            "SK": "PROFILE"
        },
        UpdateExpression="SET #role = :role",
        ExpressionAttributeNames={
            "#role": "role"
        },
        ExpressionAttributeValues={
            ":role": role
        }
    )

    return get_user_by_id(user_id)


def flag_user(user_id: str, is_flagged: bool):
    """Flag or unflag a user account."""

    user = get_user_by_id(user_id)

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found."
        )

    if user["role"] == "Admin":
        raise HTTPException(
            status_code=400,
            detail="Admin accounts cannot be flagged here."
        )

    user_table.update_item(
        Key={
            "PK": f"USER#{user_id}",
            "SK": "PROFILE"
        },
        UpdateExpression="SET is_flagged = :flagged",
        ExpressionAttributeValues={
            ":flagged": is_flagged
        }
    )

    return get_user_by_id(user_id)


def assign_issue(issue_id: str, staff_id: str, admin_id: str):
    """Assign an issue to a Staff member."""

    staff = get_user_by_id(staff_id)

    if not staff:
        raise HTTPException(
            status_code=404,
            detail="Staff account not found."
        )

    if staff.get("role") != "Staff":
        raise HTTPException(
            status_code=400,
            detail="Issues can only be assigned to Staff accounts."
        )

    if staff.get("is_flagged", False):
        raise HTTPException(
            status_code=400,
            detail="Cannot assign issues to a flagged Staff account."
        )

    try:
        response = table.update_item(
            Key={
                "PK": f"ISSUE#{issue_id}",
                "SK": "DETAILS"
            },
            UpdateExpression=(
                "SET assigned_to = :staff_id, "
                "assigned_by = :admin_id, "
                "assigned_at = :assigned_at"
            ),
            ExpressionAttributeValues={
                ":staff_id": staff_id,
                ":admin_id": admin_id,
                ":assigned_at": datetime.now(timezone.utc).isoformat()
            },
            ConditionExpression=(
                Attr("PK").exists() & Attr("SK").eq("DETAILS")
            ),
            ReturnValues="ALL_NEW"
        )

        issue = response["Attributes"]

        return {
            key: value
            for key, value in issue.items()
            if key not in ["PK", "SK"]
        }

    except ClientError as error:
        if error.response["Error"]["Code"] == "ConditionalCheckFailedException":
            raise HTTPException(
                status_code=404,
                detail="Issue not found."
            )

        raise HTTPException(
            status_code=500,
            detail="Failed to assign the issue."
        )
