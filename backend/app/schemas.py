from datetime import datetime
from typing import Optional, List

from pydantic import BaseModel, EmailStr, Field

class UserCreate(BaseModel):
    full_name: str
    email: EmailStr
    password: str = Field(min_length=6, max_length=72)


class UserLogin(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6, max_length=72)


class UserResponse(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    role: str
    created_at: datetime

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TicketCreate(BaseModel):
    title: str
    description: str
    category: Optional[str] = None
    priority: str = "MEDIUM"

class TicketUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    priority: Optional[str] = None
    status: Optional[str] = None
    assigned_to_id: Optional[int] = None

class TicketResponse(BaseModel):
    id: int
    title: str
    description: str
    category: Optional[str]
    priority: str
    status: str
    created_at: datetime
    updated_at: datetime
    resolved_at: Optional[datetime]
    created_by_id: int
    assigned_to_id: Optional[int]

    class Config:
        from_attributes = True

class CommentCreate(BaseModel):
    content: str

class CommentResponse(BaseModel):
    id: int
    content: str
    created_at: datetime
    ticket_id: int
    author_id: int

    class Config:
        from_attributes = True

class ActivityLogResponse(BaseModel):
    id: int
    action: str
    created_at: datetime
    ticket_id: int
    user_id: Optional[int]

    class Config:
        from_attributes = True

class TicketDetailResponse(TicketResponse):
    comments: List[CommentResponse] = []
    activity_logs: List[ActivityLogResponse] = []

class RoleUpdate(BaseModel):
    role: str