from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, Text, DateTime, JSON
from sqlalchemy.orm import relationship
from app.db.session import Base
import datetime

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True)
    hashed_password = Column(String(255))
    full_name = Column(String(255))
    is_active = Column(Boolean, default=True)
    is_admin = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    enrollments = relationship("Enrollment", back_populates="user")
    notes = relationship("Note", back_populates="user")
    learning_logs = relationship("LearningLog", back_populates="user")

class Course(Base):
    __tablename__ = "courses"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), index=True)
    description = Column(Text)
    # instructor = Column(String(255)) # Removed as per requirement
    category = Column(String(100))
    difficulty = Column(String(50)) # Beginner, Intermediate, Advanced
    image_url = Column(String(500))
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    enrollments = relationship("Enrollment", back_populates="course")
    chapters = relationship("Chapter", back_populates="course")

class Chapter(Base):
    __tablename__ = "chapters"

    id = Column(Integer, primary_key=True, index=True)
    course_id = Column(Integer, ForeignKey("courses.id"))
    title = Column(String(255))
    content = Column(Text) 
    order = Column(Integer)

    course = relationship("Course", back_populates="chapters")
    notes = relationship("Note", back_populates="chapter")

class Enrollment(Base):
    __tablename__ = "enrollments"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    course_id = Column(Integer, ForeignKey("courses.id"))
    progress = Column(Integer, default=0) # Percentage
    completed = Column(Boolean, default=False)
    enrolled_at = Column(DateTime, default=datetime.datetime.utcnow)
    
    # New fields for AI personalization
    current_level = Column(String(50), nullable=True) # "Beginner", "Intermediate", "Advanced"
    assessment_result = Column(JSON, nullable=True) # Store Q&A result
    personalized_plan = Column(JSON, nullable=True) # Store the AI generated plan structure
    generated_materials = Column(JSON, nullable=True) # Store the AI generated study materials
    assessment_progress = Column(JSON, nullable=True) # Store the incomplete assessment state (questions, answers, index)

    user = relationship("User", back_populates="enrollments")
    course = relationship("Course", back_populates="enrollments")

class Note(Base):
    __tablename__ = "notes"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    chapter_id = Column(Integer, ForeignKey("chapters.id"))
    content = Column(Text)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="notes")
    chapter = relationship("Chapter", back_populates="notes")

class LearningLog(Base):
    __tablename__ = "learning_logs"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    course_id = Column(Integer, ForeignKey("courses.id"), nullable=True)
    date = Column(DateTime, default=datetime.datetime.utcnow)
    duration_minutes = Column(Integer)
    
    user = relationship("User", back_populates="learning_logs")

class TopicContent(Base):
    __tablename__ = "topic_contents"

    id = Column(Integer, primary_key=True, index=True)
    course_id = Column(Integer, ForeignKey("courses.id"))
    topic = Column(String(255), index=True)
    content = Column(Text) # Markdown content
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    course = relationship("Course")
