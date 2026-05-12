from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import routers.feedback

app = FastAPI(title="FDM Feedback API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # React dev server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(routers.feedback.router)

@app.get("/")
def read_root():
    return {"message": "Welcome to FDM Feedback API"}