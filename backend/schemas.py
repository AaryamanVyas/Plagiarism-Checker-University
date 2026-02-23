from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class SubmissionBase(BaseModel):
    student_name: str
    subject: str
    text_content: str

class SubmissionCreate(SubmissionBase):
    pass

class SubmissionListItem(BaseModel):
    id: int
    student_name: str
    subject: str
    similarity_score: float
    date: datetime

    class Config:
        from_attributes = True

class SubmissionResponse(SubmissionListItem):
    highest_match_id: Optional[int] = None

class SubmissionDetail(SubmissionListItem):
    text_content: str
    highest_match_id: Optional[int] = None
    highest_match_text: Optional[str] = None
    common_ngrams: List[str] = []

    class Config:
        from_attributes = True

class UserBase(BaseModel):
    username: str
    role: str

class UserCreate(UserBase):
    password: str

class UserResponse(UserBase):
    id: int

    class Config:
        from_attributes = True


class UserLogin(BaseModel):
    username: str
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str


class LoginResponse(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse
