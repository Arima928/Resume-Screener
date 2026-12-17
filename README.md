# AI-Powered Resume Screening System

FastAPI + React app that ranks PDF/DOCX resumes against a job description using TF-IDF and cosine similarity.

## Run locally
Needs Python 3.10+ and Node.js 18+.

Backend (terminal 1):

    cd backend
    python -m venv .venv
    source .venv/bin/activate      # Windows: .venv\Scripts\activate
    pip install -r requirements.txt
    python test_eval.py
    uvicorn main:app --reload --port 8000

Frontend (terminal 2):

    cd frontend
    npm install
    npm run dev                    # http://localhost:5173

## Behaviour and limits
- Files are processed in memory; nothing is stored. Total upload limit: 50 MB.
- Files with fewer than 20 extracted words are not scored. There is no OCR.
- Matching is lexical: synonyms ("ML" vs "machine learning") do not match, and keyword stuffing can raise a score.
- The top N are shortlisted by rank, even if their scores are very low.
- A job description made only of stop words is rejected (checked on the description itself).
- There is no authentication. Do not expose real candidate data publicly without adding access control and HTTPS.

## Deployment (optional)
- Backend: `uvicorn main:app --host 0.0.0.0 --port $PORT`, with `ALLOWED_ORIGINS=https://your-frontend.example`.
- Frontend: set `VITE_API_URL=https://your-api.example`, run `npm run build`, and host `frontend/dist`.
