from datetime import datetime, timedelta
from typing import List, Optional

from fastapi import FastAPI, Depends, HTTPException, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from jose import JWTError, jwt
from passlib.context import CryptContext
from sqlalchemy.orm import Session

import models, schemas, database, plagiarism
from database import engine, get_db


SECRET_KEY = "change-this-secret-in-production"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt


models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Plagiarism Checker API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.post("/auth/signup", response_model=schemas.UserResponse)
def signup(user_in: schemas.UserCreate, db: Session = Depends(get_db)):
    existing = db.query(models.User).filter(models.User.username == user_in.username).first()
    if existing:
        raise HTTPException(status_code=400, detail="Username already registered")

    if user_in.role not in {"student", "teacher"}:
        raise HTTPException(status_code=400, detail="Role must be 'student' or 'teacher'")

    hashed_password = get_password_hash(user_in.password)
    db_user = models.User(
        username=user_in.username,
        password_hash=hashed_password,
        role=user_in.role,
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user


@app.post("/auth/login", response_model=schemas.LoginResponse)
def login(user_in: schemas.UserLogin, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.username == user_in.username).first()
    if not user or not verify_password(user_in.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Incorrect username or password")

    access_token = create_access_token(
        data={"sub": str(user.id), "username": user.username, "role": user.role}
    )
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user,
    }


@app.post("/submit", response_model=schemas.SubmissionResponse)
async def submit_assignment(
    student_name: str = Form(...),
    subject: str = Form(...),
    text_content: Optional[str] = Form(None),
    file: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db),
):
    content = text_content
    if file:
        content = (await file.read()).decode("utf-8")

    if not content:
        raise HTTPException(status_code=400, detail="No content provided")

    previous_submissions = db.query(models.Submission).all()

    similarity_score, highest_match_id = plagiarism.calculate_plagiarism(
        content, previous_submissions
    )

    new_submission = models.Submission(
        student_name=student_name,
        subject=subject,
        text_content=content,
        similarity_score=similarity_score,
        highest_match_id=highest_match_id,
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

    common_ngrams: List[str] = []
    highest_match_text = ""

    if submission.highest_match_id:
        match = (
            db.query(models.Submission)
            .filter(models.Submission.id == submission.highest_match_id)
            .first()
        )
        if match:
            highest_match_text = match.text_content
            common_ngrams = plagiarism.get_common_ngrams(
                submission.text_content, match.text_content
            )

    return {
        "id": submission.id,
        "student_name": submission.student_name,
        "subject": submission.subject,
        "text_content": submission.text_content,
        "similarity_score": submission.similarity_score,
        "date": submission.date,
        "highest_match_id": submission.highest_match_id,
        "highest_match_text": highest_match_text,
        "common_ngrams": common_ngrams,
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8000)
