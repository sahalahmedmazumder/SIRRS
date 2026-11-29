
import uuid
from datetime import datetime, timezone

from boto3.dynamodb.conditions import Attr
from botocore.exceptions import ClientError
from fastapi import HTTPException

from app.database.dynamodb import table


def get_all_issues(current_user: dict):
    """Retrieve issues according to the logged-in user's role."""

    role = current_user.get("role")
    user_id = current_user.get("user_id")

    if not user_id:
        raise HTTPException(
            status_code=401,
            detail="User information is missing."
        )

    if role not in ["Reporter", "Staff", "Admin"]:
        raise HTTPException(
            status_code=403,
            detail="Invalid user role."
        )

    try:
        response = table.scan(
            FilterExpression=Attr("SK").eq("DETAILS")
        )

        issues = response.get("Items", [])

        while response.get("LastEvaluatedKey"):
            response = table.scan(
                FilterExpression=Attr("SK").eq("DETAILS"),
                ExclusiveStartKey=response["LastEvaluatedKey"]
            )
            issues.extend(response.get("Items", []))

        # Reporter sees only their own issues.
        if role == "Reporter":
            issues = [
                issue for issue in issues
                if issue.get("reporter_id") == user_id
            ]

        # Staff sees only issues assigned to them.
        elif role == "Staff":
            issues = [
                issue for issue in issues
                if issue.get("assigned_to") == user_id
            ]

        # Admin can see all issues.

        # Remove DynamoDB internal keys.
        issues = [
            {
                key: value
                for key, value in issue.items()
                if key not in ["PK", "SK"]
            }
            for issue in issues
        ]

        return sorted(
            issues,
            key=lambda issue: issue.get("created_at", ""),
            reverse=True
        )

    except ClientError:
        raise HTTPException(
            status_code=500,
            detail="Failed to retrieve issues."
        )


def create_issue(issue_data, current_user: dict):
    """Create a new issue submitted by a Reporter."""

    if current_user.get("role") != "Reporter":
        raise HTTPException(
            status_code=403,
            detail="Only Reporters can submit issues."
        )

    user_id = current_user.get("user_id")

    if not user_id:
        raise HTTPException(
            status_code=401,
            detail="User information is missing."
        )

    issue_id = str(uuid.uuid4())
    created_at = datetime.now(timezone.utc).isoformat()

    issue = {
        "PK": f"ISSUE#{issue_id}",
        "SK": "DETAILS",
        "issue_id": issue_id,
        "title": issue_data.title,
        "category": issue_data.category,
        "description": issue_data.description,
        "location": issue_data.location,
        "priority": issue_data.priority,
        "status": "Open",
        "reporter_id": user_id,
        "assigned_to": None,
        "created_at": created_at
    }

    try:
        table.put_item(Item=issue)

        return {
            key: value
            for key, value in issue.items()
            if key not in ["PK", "SK"]
        }

    except ClientError:
        raise HTTPException(
            status_code=500,
            detail="Failed to create the issue."
        )


def update_issue(issue_id: str, issue_data, current_user: dict):
    """Allow Reporters to edit their own issues."""

    if current_user.get("role") != "Reporter":
        raise HTTPException(
            status_code=403,
            detail="Only Reporters can edit issues."
        )

    user_id = current_user.get("user_id")

    try:
        updates = issue_data.dict(
            exclude_unset=True,
            exclude_none=True
        )

        if not updates:
            raise HTTPException(
                status_code=400,
                detail="No changes were provided."
            )

        update_expression_parts = []
        expression_names = {}
        expression_values = {}

        for index, (field, value) in enumerate(updates.items()):
            name_placeholder = f"#field{index}"
            value_placeholder = f":value{index}"

            update_expression_parts.append(
                f"{name_placeholder} = {value_placeholder}"
            )

            expression_names[name_placeholder] = field
            expression_values[value_placeholder] = value

        update_expression_parts.append(
            "#updated_at = :updated_at"
        )

        expression_names["#updated_at"] = "updated_at"
        expression_values[":updated_at"] = (
            datetime.now(timezone.utc).isoformat()
        )

        response = table.update_item(
            Key={
                "PK": f"ISSUE#{issue_id}",
                "SK": "DETAILS"
            },
            UpdateExpression="SET " + ", ".join(
                update_expression_parts
            ),
            ExpressionAttributeNames=expression_names,
            ExpressionAttributeValues=expression_values,
            ConditionExpression=Attr("reporter_id").eq(user_id),
            ReturnValues="ALL_NEW"
        )

        updated_issue = response["Attributes"]

        return {
            key: value
            for key, value in updated_issue.items()
            if key not in ["PK", "SK"]
        }

    except ClientError as error:
        if error.response["Error"]["Code"] == "ConditionalCheckFailedException":
            raise HTTPException(
                status_code=403,
                detail="You can only edit your own issues."
            )

        raise HTTPException(
            status_code=500,
            detail="Failed to update the issue."
        )


def delete_issue(issue_id: str, current_user: dict):
    """Allow Reporters to delete their own resolved issues."""

    if current_user.get("role") != "Reporter":
        raise HTTPException(
            status_code=403,
            detail="Only Reporters can delete issues."
        )

    user_id = current_user.get("user_id")

    try:
        response = table.get_item(
            Key={
                "PK": f"ISSUE#{issue_id}",
                "SK": "DETAILS"
            }
        )

        issue = response.get("Item")

        if not issue:
            raise HTTPException(
                status_code=404,
                detail="Issue not found."
            )

        if issue.get("reporter_id") != user_id:
            raise HTTPException(
                status_code=403,
                detail="You can only delete your own issues."
            )

        if issue.get("status") != "Resolved":
            raise HTTPException(
                status_code=400,
                detail="Only resolved issues can be deleted."
            )

        table.delete_item(
            Key={
                "PK": f"ISSUE#{issue_id}",
                "SK": "DETAILS"
            },
            ConditionExpression=(
                Attr("reporter_id").eq(user_id)
                & Attr("status").eq("Resolved")
            )
        )

        return {
            "message": "Issue deleted successfully."
        }

    except ClientError as error:
        if error.response["Error"]["Code"] == "ConditionalCheckFailedException":
            raise HTTPException(
                status_code=403,
                detail="Issue cannot be deleted."
            )

        raise HTTPException(
            status_code=500,
            detail="Failed to delete the issue."
        )


def update_issue_status(
    issue_id: str,
    new_status: str,
    current_user: dict
):
    """Allow assigned Staff members to update issue status."""

    if current_user.get("role") != "Staff":
        raise HTTPException(
            status_code=403,
            detail="Only Staff members can update issue status."
        )

    if new_status not in ["In Progress", "Resolved"]:
        raise HTTPException(
            status_code=400,
            detail="Invalid issue status."
        )

    user_id = current_user.get("user_id")

    try:
        response = table.update_item(
            Key={
                "PK": f"ISSUE#{issue_id}",
                "SK": "DETAILS"
            },
            UpdateExpression=(
                "SET #status = :status, updated_at = :updated_at"
            ),
            ExpressionAttributeNames={
                "#status": "status"
            },
            ExpressionAttributeValues={
                ":status": new_status,
                ":updated_at": datetime.now(
                    timezone.utc
                ).isoformat()
            },
            ConditionExpression=Attr("assigned_to").eq(user_id),
            ReturnValues="ALL_NEW"
        )

        updated_issue = response["Attributes"]

        return {
            key: value
            for key, value in updated_issue.items()
            if key not in ["PK", "SK"]
        }

    except ClientError as error:
        if error.response["Error"]["Code"] == "ConditionalCheckFailedException":
            raise HTTPException(
                status_code=403,
                detail="Issue not found or not assigned to you."
            )

        raise HTTPException(
            status_code=500,
            detail="Failed to update issue status."
        )
