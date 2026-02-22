# Plagiarism Checker University Portal

A robust, modern Web Application designed for educational institutions to monitor and verify the originality of student assignments.

## 🌟 Key Features
- **Smart Scanning**: Uses Machine Learning (TF-IDF & Cosine Similarity) to detect plagiarism within seconds.
- **Dual View Interface**:
  - **Student Portal**: Easy submission of text or files with an "AI Scan" animation.
  - **Teacher Dashboard**: Real-time monitoring of similarity scores across the whole class.
- **Detailed Visual Reports**: Side-by-side comparison highlighting exact overlapping phrases (N-gram matching).
- **Responsive Design**: Premium UI built with Tailwind CSS, featuring glassmorphism and smooth transitions.

## 🛠️ Tech Stack
- **Frontend**: React.js, Vite, Tailwind CSS, Axios.
- **Backend**: Python (FastAPI), SQLAlchemy.
- **Analytics**: Scikit-Learn (NLP).
- **Database**: SQLite.

## 🚀 Getting Started

### Prerequisites
- Python 3.10+
- Node.js 18+

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/KunshrJain/Plagiarism-Checker-University.git
   cd Plagiarism-Checker-University
   ```

2. **Setup Backend**:
   ```bash
   cd backend
   python3 -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   uvicorn main:app --reload
   ```

3. **Setup Frontend**:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

## 📚 For Teachers: How it Works
The system doesn't just look for exact copies; it understands the "importance" of words using **TF-IDF**. It ignores common words like "the" or "is" and focuses on unique vocabulary to determine if a student has copied conceptual work. 

The **Highlighting Utility** flags sequences of 5 or more identical words, making it easy for teachers to cite specific instances of academic dishonesty during reviews.

---
Created by [Kunsh Jain](https://github.com/KunshrJain)
