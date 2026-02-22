from sqlalchemy import Column, Integer, String, Float, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
import database
Base = database.Base
import datetime

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    password_hash = Column(String)
    role = Column(String) # 'student' or 'teacher'

class Assignment(Base):
    __tablename__ = "assignments"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String)
    subject = Column(String)
    description = Column(Text)

class Submission(Base):
    __tablename__ = "submissions"

    id = Column(Integer, primary_key=True, index=True)
    student_name = Column(String)
    subject = Column(String)
    text_content = Column(Text)
    similarity_score = Column(Float, default=0.0)
    highest_match_id = Column(Integer, ForeignKey("submissions.id"), nullable=True)
    date = Column(DateTime, default=datetime.datetime.utcnow)
    assignment_id = Column(Integer, ForeignKey("assignments.id"), nullable=True)

    # Relationship to itself for the highest match
    highest_match = relationship("Submission", remote_side=[id])
