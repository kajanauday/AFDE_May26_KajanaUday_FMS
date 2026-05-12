from pydantic import BaseModel
from datetime import datetime

class FeedbackBase(BaseModel):
    participant_name: str
    program_name: str
    rating: int
    comments: str | None = None

class FeedbackCreate(FeedbackBase):
    pass

class Feedback(FeedbackBase):
    feedback_id: int
    submitted_at: datetime

    class Config:
        from_attributes = True


class FeedbackRequestBase(BaseModel):
    participant_name: str
    program_name: str

class FeedbackRequestCreate(FeedbackRequestBase):
    pass

class FeedbackRequest(FeedbackRequestBase):
    request_id: int
    status: str
    created_at: datetime

    class Config:
        from_attributes = True