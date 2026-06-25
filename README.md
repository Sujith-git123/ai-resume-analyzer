# AI Resume Analyzer

A full-stack AI-powered resume analyzer that helps users compare their PDF resume against a job description and receive structured feedback such as ATS score, matching skills, missing skills, weak areas, and AI-generated resume improvement suggestions.

The application includes secure authentication, PDF text extraction, Gemini AI integration, PostgreSQL-based analysis history, and a polished React dashboard.

---

## Features

* User registration and login
* JWT-based authentication
* Password hashing using bcrypt
* Protected API routes
* PDF resume upload
* Resume text extraction using PyMuPDF
* Job description based AI analysis
* ATS score generation
* Matching skills detection
* Missing skills detection
* Resume strengths and weak areas
* AI-generated project improvement suggestions
* Improved resume bullet points
* PostgreSQL analysis history
* User-specific history access
* View and delete previous analyses
* Clean responsive React UI

---

## Tech Stack

### Frontend

* React
* Vite
* Tailwind CSS
* Axios
* React Router DOM

### Backend

* FastAPI
* Python
* PostgreSQL
* SQLAlchemy
* JWT authentication
* Passlib bcrypt
* PyMuPDF
* Gemini API
* Pydantic

---

## Project Architecture

```text
User Browser
    |
    | Register / Login / Upload Resume / View History
    v
React Frontend
    |
    | Axios API Requests
    v
FastAPI Backend
    |
    |-----------------------------|
    |                             |
    v                             v
Authentication Layer        Resume Analyzer Layer
JWT + bcrypt                PDF extraction + Gemini API
    |                             |
    v                             v
PostgreSQL Users Table      PostgreSQL Analysis History Table
```

---

## How It Works

1. User creates an account or logs in.
2. Backend validates credentials and returns a JWT token.
3. User uploads a PDF resume and pastes a job description.
4. Backend verifies the JWT token.
5. Backend extracts text from the uploaded PDF using PyMuPDF.
6. Resume text and job description are sent to Gemini API.
7. Gemini returns structured JSON analysis.
8. Backend saves the analysis in PostgreSQL.
9. Frontend displays ATS score, skills, feedback, and improvement suggestions.
10. User can view or delete previous analyses from the history dashboard.

---

## Folder Structure

```text
AIResume/
│
├── backend/
│   ├── main.py
│   ├── database.py
│   ├── models.py
│   ├── RegisterModel.py
│   ├── LoginModel.py
│   ├── requirements.txt
│   ├── .env.example
│   └── uploads/
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

---

## API Endpoints

### Authentication

| Method | Endpoint    | Description                     |
| ------ | ----------- | ------------------------------- |
| POST   | `/register` | Register a new user             |
| POST   | `/login`    | Login user and return JWT token |

### Resume Analysis

| Method | Endpoint          | Description                                     |
| ------ | ----------------- | ----------------------------------------------- |
| POST   | `/analyze-resume` | Analyze uploaded resume against job description |

### Analysis History

| Method | Endpoint         | Description                           |
| ------ | ---------------- | ------------------------------------- |
| GET    | `/analyses`      | Get logged-in user's analysis history |
| GET    | `/analyses/{id}` | Get one analysis result               |
| DELETE | `/analyses/{id}` | Delete one analysis result            |

---

## Database Schema

### Users Table

```text
users
- id
- name
- email
- password
- created_at
```

### Analysis History Table

```text
analysis_history
- id
- user_id
- filename
- job_description
- ats_score
- analysis_json
- created_at
```

---

## Setup Instructions

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/ai-resume-analyzer.git
cd ai-resume-analyzer
```

---

## Backend Setup

### 2. Create Virtual Environment

```bash
cd backend
python -m venv myenv
```

Activate virtual environment on Windows:

```bash
myenv\Scripts\activate
```

Activate virtual environment on macOS/Linux:

```bash
source myenv/bin/activate
```

---

### 3. Install Backend Dependencies

```bash
pip install -r requirements.txt
```

If bcrypt causes version issues, install this version:

```bash
pip install bcrypt==4.0.1
```

---

### 4. Create PostgreSQL Database

Open PostgreSQL and create a database:

```sql
CREATE DATABASE resume_analyzer_db;
```

---

### 5. Configure Environment Variables

Create a `.env` file inside the `backend/` folder.

```env
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/resume_analyzer_db
GEMINI_API_KEY=your_gemini_api_key
SECRET_KEY=your_secret_key
ALGORITHM=HS256
```

If your PostgreSQL password contains `@`, encode it as `%40`.

Example:

```env
DATABASE_URL=postgresql://postgres:Sujith%402006@localhost:5432/resume_analyzer_db
```

---

### 6. Run Backend Server

```bash
python -m uvicorn main:app --reload
```

Backend will run at:

```text
http://127.0.0.1:8000
```

Swagger API docs:

```text
http://127.0.0.1:8000/docs
```

---

## Frontend Setup

### 7. Install Frontend Dependencies

Open another terminal:

```bash
cd frontend
npm install
```

---

### 8. Run Frontend

```bash
npm run dev
```

Frontend will run at:

```text
http://localhost:5173
```

---

## Environment Safety

This project uses API keys and database credentials. Do not push `.env` files to GitHub.

The `.gitignore` should include:

```gitignore
backend/.env
backend/myenv/
backend/venv/
backend/__pycache__/
backend/uploads/

frontend/node_modules/
frontend/dist/
frontend/.env
```

Use `.env.example` to show required variables without exposing real secrets.

---



## Key Technical Highlights

* Implemented JWT authentication to protect resume analysis APIs.
* Used bcrypt password hashing to securely store user credentials.
* Designed PostgreSQL schemas for users and analysis history.
* Added user-specific authorization so users can only access their own analyses.
* Integrated Gemini API to generate structured resume feedback.
* Used PyMuPDF to extract resume text from uploaded PDF files.
* Built a responsive React dashboard with ATS score visualization and history management.

---

## Future Improvements

* Add Redis background job queue for asynchronous resume analysis.
* Add resume version comparison.
* Add multi-job-description matching.
* Add skill gap learning roadmap.
* Add downloadable improved resume suggestions.
* Add deployment using Vercel, Render, and Neon PostgreSQL.
* Add rate limiting for free users.
* Add admin dashboard and analytics.

---

## Resume Description

AI Resume Analyzer – Full-Stack AI Career Assistant

Built a full-stack AI resume analyzer using React, FastAPI, PostgreSQL, and Gemini API, enabling users to upload PDF resumes, compare them against job descriptions, and receive structured ATS scores, missing skills, and improvement suggestions.

Implemented JWT-based authentication with bcrypt password hashing and protected APIs, allowing users to securely store, retrieve, and delete personalized resume analysis history.

Designed PostgreSQL schemas for users and analysis history with user-specific authorization, ensuring each user can only access their own resume analyses.

Developed a polished React dashboard with resume upload, job description input, ATS score visualization, AI feedback cards, and analysis history management.

---

## Author

**Sujith T**

GitHub: https://github.com/YOUR_USERNAME
LinkedIn: https://www.linkedin.com/in/YOUR_LINKEDIN_USERNAME/
