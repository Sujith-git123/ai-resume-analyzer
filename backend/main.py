from fastapi import FastAPI,UploadFile,File,HTTPException,Form,Depends,Header
from fastapi.middleware.cors import CORSMiddleware
from passlib.context import CryptContext
from jose import jwt, JWTError
from pydantic import BaseModel,EmailStr
from datetime import datetime,timedelta
import fitz
import os
from dotenv import load_dotenv
from google import genai
import json 
from sqlalchemy.orm import Session
from database import SessionLocal , engine
from models import Base, User, AnalysisHistory
from RegisterModel import RegisterRequest
from LoginModel import LoginRequest
load_dotenv()
app = FastAPI(title="AI Resume Analyzer")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
Base.metadata.create_all(bind = engine)

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

SECRET_KEY = os.getenv("SECRET_KEY")
ALGORITHM = os.getenv("ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES = 60
def create_access_token(data:dict):
    to_encode = data.copy()

    expire = datetime.utcnow() + timedelta(minutes = ACCESS_TOKEN_EXPIRE_MINUTES)

    to_encode.update({"exp":expire})

    token = jwt.encode(to_encode,SECRET_KEY,algorithm = ALGORITHM)
    return token

def get_db():
    db = SessionLocal()
    try:
        yield db 
    finally:
        db.close()
def hash_password(password:str):
    return pwd_context.hash(password)

@app.get("/")
def home():
  return {"message": "Welcome to the AI Resume Analyzer"}


@app.post("/register")
def register(user: RegisterRequest, db: Session = Depends(get_db)):
    existing_user = db.query(User).filter(User.email == user.email).first()

    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    if len(user.password.encode("utf-8")) > 72:
        raise HTTPException(
            status_code=400,
            detail="Password must be 72 bytes or less"
        )

    new_user = User(
        name=user.name,
        email=user.email,
        password=hash_password(user.password)
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return {
        "message": "User registered successfully",
        "user": {
            "id": new_user.id,
            "name": new_user.name,
            "email": new_user.email
        }
    }

def verify_password(plain_password:str,hashed_password:str):
    return pwd_context.verify(plain_password,hashed_password)


def get_current_user(authorization:str = Header(None),db:Session = Depends(get_db)):
    if not authorization:
        raise HTTPException(status_code = 401 , detail = "Authorization header was missing")

    try:
        schema , token = authorization.split()

        if schema.lower() != "bearer":
            raise HTTPException(status_code = 401 , detail = "Invalid authentication Schema")

        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])

        email = payload.get("sub")

        if email is None:
            raise HTTPException(status_code = 401 , detail = "Invalid token")

        user = db.query(User).filter(User.email == email).first()

        if not user:
            raise HTTPException(status_code = 401 , detail = "User Not found")

        return user
    except ValueError:
        raise HTTPException(status_code = 401 , detail = "Invalid authorization header")
    except JWTError:
        raise HTTPException(status_code = 401 ,detail = "Invalid or expired token")





@app.post("/login")
def login(user:LoginRequest , db:Session = Depends(get_db)):
    
    db_user = db.query(User).filter(User.email == user.email).first()

    if not db_user:
        raise HTTPException(status_code = 401 , detail = "Invalid Email or Password")
    if not verify_password(user.password , db_user.password):
        raise HTTPException(status_code = 401 , detail = "Invalid Email or Password")
    
    token = create_access_token({"sub":db_user.email})

    return {
        "access_token":token,
        "token_type":"bearer",
        "user":{
            "id":db_user.id,
            "name":db_user.name,
            "email":db_user.email
        }
    }



def analyze_with_ai(resume_text: str, job_description: str):
    prompt = f"""
You are an expert ATS resume analyzer and software engineering recruiter.

Analyze the resume against the job description.

Return ONLY valid JSON.
Do not include markdown.
Do not include explanation outside JSON.

JSON format:

{{
  "ats_score": 0,
  "summary": "",
  "matching_skills": [],
  "missing_skills": [],
  "strengths": [],
  "weak_areas": [],
  "project_improvement_suggestions": [],
  "improved_resume_bullets": [],
  "final_advice": ""
}}

Rules:
- ats_score must be an integer from 0 to 100.
- matching_skills should contain skills found in both resume and job description.
- missing_skills should contain important JD skills missing from resume.
- strengths should mention strong parts of the resume.
- weak_areas should mention weak parts.
- improved_resume_bullets should be strong ATS-friendly resume bullet points.
- Keep each list between 3 and 7 items.

Resume:
{resume_text}

Job Description:
{job_description}
"""

    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt
    )

    return response.text


@app.post("/analyze-resume")
async def analyze_resume(
    file: UploadFile = File(...),
    job_description: str = Form(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if file.content_type != "application/pdf":
        raise HTTPException(status_code=400, detail="Only PDF files are allowed")

    if not job_description.strip():
        raise HTTPException(status_code=400, detail="Job description is required")

    pdf_bytes = await file.read()

    try:
        pdf = fitz.open(stream=pdf_bytes, filetype="pdf")

        resume_text = ""

        for page in pdf:
            resume_text += page.get_text()

        pdf.close()

    except Exception:
        raise HTTPException(status_code=400, detail="Invalid PDF file")

    if not resume_text.strip():
        raise HTTPException(status_code=400, detail="Could not extract text from PDF")

    try:
        ai_response = analyze_with_ai(resume_text, job_description)

        ai_response = ai_response.replace("```json", "")
        ai_response = ai_response.replace("```", "")
        ai_response = ai_response.strip()

        analysis_json = json.loads(ai_response)
        history = AnalysisHistory(
            user_id=current_user.id,
            filename=file.filename,
            job_description=job_description,
            ats_score=analysis_json.get("ats_score", 0),
            analysis_json=analysis_json
        )

        db.add(history)
        db.commit()
        db.refresh(history)

    except json.JSONDecodeError:
        raise HTTPException(status_code=500, detail="AI returned invalid JSON")

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    return {
        "message": "Resume analyzed successfully",
        "history_id": history.id,
        "user": {
            "id": current_user.id,
            "name": current_user.name,
            "email": current_user.email
        },
        "filename": file.filename,
        "resume_text_length": len(resume_text),
        "job_description_length": len(job_description),
        "analysis": analysis_json
    }

@app.get("/analyses")
def get_my_analyses(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    analyses = (
        db.query(AnalysisHistory)
        .filter(AnalysisHistory.user_id == current_user.id)
        .order_by(AnalysisHistory.created_at.desc())
        .all()
    )

    return {
        "count": len(analyses),
        "analyses": analyses
    }

@app.delete("/analyses/{analysis_id}")
def delete_analysis(
    analysis_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    analysis = (
        db.query(AnalysisHistory)
        .filter(
            AnalysisHistory.id == analysis_id,
            AnalysisHistory.user_id == current_user.id
        )
        .first()
    )

    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")

    db.delete(analysis)
    db.commit()

    return {"message": "Analysis deleted successfully"}