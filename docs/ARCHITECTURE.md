# System Architecture & Pipeline

This document explains the technical implementation and data flow of the Plagiarism Checker University portal.

## 1. High-Level Pipeline
The system follows a modern **Full-Stack** architecture:
`Student Submission` -> `FastAPI Backend` -> `Logic Engine (NLP)` -> `SQLite Database` -> `Teacher Dashboard`.

### Step-by-Step Data Flow:
1. **Student Submission**: The student provides text or a `.txt` file via the React frontend.
2. **API Processing**: The `POST /submit` endpoint receives the data. FastAPI extracts the text if a file was uploaded.
3. **Plagiarism Logic**:
   - The engine fetches all existing submissions from the database.
   - It uses **TF-IDF (Term Frequency-Inverse Document Frequency)** to vectorize the new text and existing texts.
   - **Cosine Similarity** is calculated between the new vector and all others to find the highest match percentage.
4. **N-Gram Analysis**: If a match is found, the system performs an **N-gram (size=5)** comparison to find exact overlapping word sequences for visual highlighting.
5. **Storage**: The submission, its similarity score, and the ID of the matching document are saved to SQL.
6. **Teacher Review**: The teacher's dashboard displays a list of results. Clicking "View Report" triggers the **Highlighting Utility** to show students' work side-by-side with the plagiarized source.

## 2. File Explanations

### Backend (`/backend`)
- `main.py`: Entry point. Defines API routes (`/submit`, `/submissions`, `/submission/{id}`).
- `plagiarism.py`: The "Brain". Contains `scikit-learn` logic for vectorization and similarity scores.
- `models.py`: Database schema definitions (SQLAlchemy).
- `schemas.py`: Data validation using Pydantic (ensures clean data input/output).
- `database.py`: Configuration for the SQLite engine and session management.

### Frontend (`/frontend`)
- `src/App.jsx`: Main UI router.
- `src/components/StudentView.jsx`: The submission form with file/text support.
- `src/components/TeacherView.jsx`: The dashboard table using Tailwind CSS.
- `src/components/ReportModal.jsx`: The side-by-side comparison UI with keyword highlighting.
- `src/index.css`: Tailwind configuration and custom "Glassmorphism" styles.

## 3. Technology Stack
- **Frontend**: React (Vite), Tailwind CSS (Aesthetics), Axios (API calls).
- **Backend**: FastAPI (Python), SQLAlchemy (ORM).
- **Machine Learning**: Scikit-learn (TF-IDF, Cosine Similarity).
- **Database**: SQLite3.
