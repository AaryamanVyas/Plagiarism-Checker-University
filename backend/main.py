from fastapi import FastAPI, Depends, HTTPException, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Optional
import os

import models, schemas, database, plagiarism
from database import engine, get_db

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Plagiarism Checker API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/submit", response_model=schemas.SubmissionResponse)
async def submit_assignment(
    student_name: str = Form(...),
    subject: str = Form(...),
    text_content: Optional[str] = Form(None),
    file: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db)
):
    content = text_content
    if file:
        content = (await file.read()).decode("utf-8")
    
    if not content:
        raise HTTPException(status_code=400, detail="No content provided")

    # Fetch previous submissions
    previous_submissions = db.query(models.Submission).all()
    
    # Calculate similarity
    similarity_score, highest_match_id = plagiarism.calculate_plagiarism(content, previous_submissions)
    
    # Save submission
    new_submission = models.Submission(
        student_name=student_name,
        subject=subject,
        text_content=content,
        similarity_score=similarity_score,
        highest_match_id=highest_match_id
    )
    db.add(new_submission)
    db.commit()
    db.refresh(new_submission)
    
    return new_submission

@app.get("/submissions", response_model=List[schemas.SubmissionListItem])
def get_submissions(db: Session = Depends(get_db)):
    return db.query(models.Submission).order_by(models.Submission.date.desc()).all()

@app.get("/submission/{submission_id}", response_model=schemas.SubmissionDetail)
def get_submission_detail(submission_id: int, db: Session = Depends(get_db)):
    submission = db.query(models.Submission).filter(models.Submission.id == submission_id).first()
    if not submission:
        raise HTTPException(status_code=404, detail="Submission not found")
    
    common_ngrams = []
    highest_match_text = ""
    
    if submission.highest_match_id:
        match = db.query(models.Submission).filter(models.Submission.id == submission.highest_match_id).first()
        if match:
            highest_match_text = match.text_content
            common_ngrams = plagiarism.get_common_ngrams(submission.text_content, match.text_content)
            
    return {
        "id": submission.id,
        "student_name": submission.student_name,
        "subject": submission.subject,
        "text_content": submission.text_content,
        "similarity_score": submission.similarity_score,
        "date": submission.date,
        "highest_match_id": submission.highest_match_id,
        "highest_match_text": highest_match_text,
        "common_ngrams": common_ngrams
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
