import uuid
from datetime import datetime, timezone

from boto3.dynamodb.conditions import Key
from fastapi import HTTPException

from app.database.dynamodb import user_table
from app.auth.security import hash_password


def get_user_by_id(user_id: str):
    response = user_table.get_item(
        Key={
            "PK": f"USER#{user_id}",
            "SK": "PROFILE"
        }
    )
    return response.get("Item")


def get_user_by_email(email: str):
    response = user_table.query(
        IndexName="EmailIndex",
        KeyConditionExpression=Key("email").eq(email.lower().strip())
    )

    users = response.get("Items", [])
    return users[0] if users else None


def register_user(name: str, email: str, password: str):
    email = email.lower().strip()

    existing_user = get_user_by_email(email)

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="An account with this email already exists."
        )

    user_id = str(uuid.uuid4())

    user = {
        "PK": f"USER#{user_id}",
        "SK": "PROFILE",
        "user_id": user_id,
        "name": name.strip(),
        "email": email,
        "password_hash": hash_password(password),
        "role": "Reporter",
        "is_flagged": False,
        "created_at": datetime.now(timezone.utc).isoformat()
    }

    user_table.put_item(
        Item=user,
        ConditionExpression="attribute_not_exists(PK)"
    )

    return {
        "user_id": user["user_id"],
        "name": user["name"],
        "email": user["email"],
        "role": user["role"],
        "is_flagged": user["is_flagged"],
        "created_at": user["created_at"]
    }


def update_user_profile(
    user_id: str,
    name: str | None = None,
    email: str | None = None
):
    user = get_user_by_id(user_id)

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found."
        )

    update_fields = []
    expression_names = {}
    expression_values = {}

    if name is not None:
        cleaned_name = name.strip()

        if not cleaned_name:
            raise HTTPException(
                status_code=400,
                detail="Name cannot be empty."
            )

        update_fields.append("#name = :name")
        expression_names["#name"] = "name"
        expression_values[":name"] = cleaned_name

    if email is not None:
        cleaned_email = email.lower().strip()

        if not cleaned_email:
            raise HTTPException(
                status_code=400,
                detail="Email cannot be empty."
            )

        existing_user = get_user_by_email(cleaned_email)

        if existing_user and existing_user["user_id"] != user_id:
            raise HTTPException(
                status_code=409,
                detail="This email is already in use."
            )

        update_fields.append("#email = :email")
        expression_names["#email"] = "email"
        expression_values[":email"] = cleaned_email

    if not update_fields:
        raise HTTPException(
            status_code=400,
            detail="No profile information provided."
        )

    user_table.update_item(
        Key={
            "PK": f"USER#{user_id}",
            "SK": "PROFILE"
        },
        UpdateExpression="SET " + ", ".join(update_fields),
        ExpressionAttributeNames=expression_names,
        ExpressionAttributeValues=expression_values
    )

    return get_user_by_id(user_id)