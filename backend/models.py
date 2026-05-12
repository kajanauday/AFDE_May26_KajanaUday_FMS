from sqlalchemy import Column, Integer, String, Text, DateTime
from sqlalchemy.sql import func
from database import Base

class Feedback(Base):
    __tablename__ = "feedback"

    feedback_id = Column(Integer, primary_key=True, index=True)
    participant_name = Column(String, index=True)
    program_name = Column(String, index=True)
    rating = Column(Integer)
    comments = Column(Text, nullable=True)
    submitted_at = Column(DateTime(timezone=True), server_default=func.now())


class FeedbackRequest(Base):
    __tablename__ = "feedback_requests"

    request_id = Column(Integer, primary_key=True, index=True)
    participant_name = Column(String, index=True)
    program_name = Column(String, index=True)
    status = Column(String, default="pending", index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())