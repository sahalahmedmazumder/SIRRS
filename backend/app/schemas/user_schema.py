
from pydantic import BaseModel, EmailStr, Field
from typing import Literal


class UserRegister(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class UserProfileUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=100)
    email: EmailStr | None = None


class UserResponse(BaseModel):
    user_id: str
    name: str
    email: EmailStr
    role: Literal["Reporter", "Staff", "Admin"]
    is_flagged: bool = False
    created_at: str | None = None


class UserRoleUpdate(BaseModel):
    role: Literal["Reporter", "Staff"]


class UserFlagUpdate(BaseModel):
    is_flagged: bool
