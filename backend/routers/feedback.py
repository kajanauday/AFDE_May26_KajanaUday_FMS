from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import crud, models, schemas
import database

models.Base.metadata.create_all(bind=database.engine)

def get_db():
    db = database.SessionLocal()
    try:
        yield db
    finally:
        db.close()

router = APIRouter()

@router.get("/feedback", response_model=list[schemas.Feedback])
def read_feedbacks(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    feedbacks = crud.get_feedbacks(db, skip=skip, limit=limit)
    return feedbacks

@router.get("/feedback/{feedback_id}", response_model=schemas.Feedback)
def read_feedback(feedback_id: int, db: Session = Depends(get_db)):
    db_feedback = crud.get_feedback(db, feedback_id=feedback_id)
    if db_feedback is None:
        raise HTTPException(status_code=404, detail="Feedback not found")
    return db_feedback

@router.post("/feedback", response_model=schemas.Feedback)
def create_feedback(feedback: schemas.FeedbackCreate, db: Session = Depends(get_db)):
    return crud.create_feedback(db=db, feedback=feedback)

@router.put("/feedback/{feedback_id}", response_model=schemas.Feedback)
def update_feedback(feedback_id: int, feedback: schemas.FeedbackCreate, db: Session = Depends(get_db)):
    db_feedback = crud.update_feedback(db, feedback_id=feedback_id, feedback=feedback)
    if db_feedback is None:
        raise HTTPException(status_code=404, detail="Feedback not found")
    return db_feedback

@router.delete("/feedback/{feedback_id}")
def delete_feedback(feedback_id: int, db: Session = Depends(get_db)):
    success = crud.delete_feedback(db, feedback_id=feedback_id)
    if not success:
        raise HTTPException(status_code=404, detail="Feedback not found")
    return {"message": "Feedback deleted"}

@router.post("/feedback/{feedback_id}/reopen", response_model=schemas.FeedbackRequest)
def reopen_feedback(feedback_id: int, db: Session = Depends(get_db)):
    db_request = crud.reopen_feedback(db, feedback_id=feedback_id)
    if db_request is None:
        raise HTTPException(status_code=404, detail="Feedback not found")
    return db_request

@router.get("/requests", response_model=list[schemas.FeedbackRequest])
def read_requests(status: str = 'pending', skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    requests = crud.get_requests(db, status=status, skip=skip, limit=limit)
    return requests

@router.post("/requests", response_model=schemas.FeedbackRequest)
def create_request(request: schemas.FeedbackRequestCreate, db: Session = Depends(get_db)):
    return crud.create_request(db=db, request=request)

@router.post("/requests/{request_id}/complete", response_model=schemas.FeedbackRequest)
def complete_request(request_id: int, db: Session = Depends(get_db)):
    db_request = crud.complete_request(db, request_id=request_id)
    if db_request is None:
        raise HTTPException(status_code=404, detail="Request not found")
    return db_request

@router.delete("/requests/{request_id}")
def delete_request(request_id: int, db: Session = Depends(get_db)):
    success = crud.delete_request(db, request_id=request_id)
    if not success:
        raise HTTPException(status_code=404, detail="Request not found")
    return {"message": "Request deleted"}