import io
import os

from fastapi import FastAPI, File, Form, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.formparsers import MultiPartParser

from screening import analyse_text, extract_text, rank_candidates

MAX_REQUEST_BYTES = 50 * 1024 * 1024
# Starlette spools large uploads to temp files; raise the threshold to stay in memory.
# The attribute name differs between Starlette versions, so set both.
MultiPartParser.spool_max_size = MultiPartParser.max_file_size = MAX_REQUEST_BYTES

app = FastAPI(title="Resume Screening API")


@app.middleware("http")
async def limit_size(request: Request, call_next):
    if request.method == "POST":
        length = request.headers.get("content-length", "")
        if not length.isdigit() or int(length) > MAX_REQUEST_BYTES:
            return JSONResponse({"detail": "Upload must be 50 MB or less in total."}, 413)
    return await call_next(request)


app.add_middleware(  # added last so it also wraps the size-limit responses
    CORSMiddleware,
    allow_origins=os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(","),
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.post("/api/rank")
def rank(files: list[UploadFile] = File(default=[]),
         job_description: str = Form(""),
         shortlist_size: int = Form(3, ge=1, le=50)):
    if not job_description.strip():
        raise HTTPException(400, "Job description is empty.")
    if not files:
        raise HTTPException(400, "No files were uploaded.")

    names, texts, warnings = [], [], []
    for upload in files:
        name = upload.filename or "unnamed"
        text, error = extract_text(name, io.BytesIO(upload.file.read()))
        if error:
            warnings.append({"file": name, "type": "error", "message": error})
        elif analyse_text(text)["image_only_suspected"]:
            warnings.append({"file": name, "type": "warning", "message":
                "Little or no text extracted (possibly a scanned file); not scored."})
        else:
            names.append(name)
            texts.append(text)

    try:
        df = rank_candidates(job_description, names, texts, shortlist_size)
    except ValueError as exc:
        raise HTTPException(400, str(exc)) from exc

    board = [{"rank": int(r), "file": f, "match_percent": float(m), "status": s, "matched_terms": t}
             for r, f, m, s, t in df.itertuples(index=False, name=None)]
    return {"leaderboard": board, "warnings": warnings, "summary": {
        "total_uploaded": len(files), "total_scored": len(board),
        "shortlisted_count": sum(x["status"] == "Shortlisted" for x in board)}}
