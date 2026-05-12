import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from database import engine, SessionLocal
from models import Base, FeedbackRequest
from schemas import FeedbackRequestCreate
from crud import create_request

# Create all tables
Base.metadata.create_all(bind=engine)

# Seed dummy feedback requests for user only
with SessionLocal() as db:
    pending_exists = db.query(FeedbackRequest).filter(
        FeedbackRequest.participant_name == 'user',
        FeedbackRequest.status == 'pending'
    ).first()

    if not pending_exists:
        program_names = [
            'Training Program',
            'Workshop',
            'Product Review',
            'Customer Onboarding',
            'Employee Engagement'
        ]
        for program_name in program_names:
            create_request(db, FeedbackRequestCreate(
                participant_name='user',
                program_name=program_name
            ))

print("Database and tables created successfully!")
print("Dummy feedback requests inserted for user if none existed.")