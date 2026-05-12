from sqlalchemy.orm import Session
import models, schemas

def get_feedbacks(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Feedback).offset(skip).limit(limit).all()

def get_feedback(db: Session, feedback_id: int):
    return db.query(models.Feedback).filter(models.Feedback.feedback_id == feedback_id).first()

def create_feedback(db: Session, feedback: schemas.FeedbackCreate):
    db_feedback = models.Feedback(**feedback.dict())
    db.add(db_feedback)
    db.commit()
    db.refresh(db_feedback)
    return db_feedback

def update_feedback(db: Session, feedback_id: int, feedback: schemas.FeedbackCreate):
    db_feedback = db.query(models.Feedback).filter(models.Feedback.feedback_id == feedback_id).first()
    if db_feedback:
        for key, value in feedback.dict().items():
            setattr(db_feedback, key, value)
        db.commit()
        db.refresh(db_feedback)
        return db_feedback
    return None

def delete_feedback(db: Session, feedback_id: int):
    db_feedback = db.query(models.Feedback).filter(models.Feedback.feedback_id == feedback_id).first()
    if db_feedback:
        db.delete(db_feedback)
        db.commit()
        return True
    return False


def reopen_feedback(db: Session, feedback_id: int):
    db_feedback = db.query(models.Feedback).filter(models.Feedback.feedback_id == feedback_id).first()
    if not db_feedback:
        return None

    db_request = models.FeedbackRequest(
        participant_name=db_feedback.participant_name,
        program_name=db_feedback.program_name,
        status='pending'
    )
    db.add(db_request)
    db.delete(db_feedback)
    db.commit()
    db.refresh(db_request)
    return db_request


def get_requests(db: Session, status: str = 'pending', skip: int = 0, limit: int = 100):
    query = db.query(models.FeedbackRequest)
    if status:
        query = query.filter(models.FeedbackRequest.status == status)
    return query.offset(skip).limit(limit).all()

def get_request(db: Session, request_id: int):
    return db.query(models.FeedbackRequest).filter(models.FeedbackRequest.request_id == request_id).first()

def create_request(db: Session, request: schemas.FeedbackRequestCreate):
    db_request = models.FeedbackRequest(**request.dict())
    db.add(db_request)
    db.commit()
    db.refresh(db_request)
    return db_request

def complete_request(db: Session, request_id: int):
    db_request = db.query(models.FeedbackRequest).filter(models.FeedbackRequest.request_id == request_id).first()
    if db_request:
        db_request.status = 'completed'
        db.commit()
        db.refresh(db_request)
        return db_request
    return None

def delete_request(db: Session, request_id: int):
    db_request = db.query(models.FeedbackRequest).filter(models.FeedbackRequest.request_id == request_id).first()
    if db_request:
        db.delete(db_request)
        db.commit()
        return True
    return False