from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime

# Token Schemas
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

# User Schemas
class UserBase(BaseModel):
    email: str
    full_name: Optional[str] = None

class UserCreate(UserBase):
    password: str

class User(UserBase):
    id: int
    is_active: bool
    is_admin: bool
    created_at: datetime

    class Config:
        from_attributes = True

# Course Schemas
class CourseBase(BaseModel):
    title: str
    description: Optional[str] = None
    category: str
    difficulty: str
    image_url: Optional[str] = None

class CourseCreate(CourseBase):
    pass

class ChapterBase(BaseModel):
    title: str
    content: Optional[str] = None
    order: int

class ChapterCreate(ChapterBase):
    pass

class Chapter(ChapterBase):
    id: int
    course_id: int

    class Config:
        from_attributes = True

class Course(CourseBase):
    id: int
    created_at: datetime
    chapters: List[Chapter] = []

    class Config:
        from_attributes = True

class NoteBase(BaseModel):
    content: str

class NoteCreate(NoteBase):
    pass

class Note(NoteBase):
    id: int
    user_id: int
    chapter_id: int
    created_at: datetime

    class Config:
        from_attributes = True

class TopicRequest(BaseModel):
    topic: str

class AssessmentSave(BaseModel):
    questions: List[Dict[str, Any]]
    answers: Dict[str, Any]
    current_index: int = 0
