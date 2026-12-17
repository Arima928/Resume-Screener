"""Core NLP: extraction, preprocessing, TF-IDF ranking and evaluation."""
import re
from pathlib import Path

import pandas as pd
import pdfplumber
from docx import Document
from docx.table import Table
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

TOKEN_PATTERN = r"(?u)[a-z0-9][a-z0-9+#.\-]*"
MIN_WORDS = 20
NO_TERMS = "No usable terms remain after stop-word removal."
COLUMNS = ["Rank", "File", "Match %", "Status", "Matched Terms"]


def extract_pdf(file) -> str:
    with pdfplumber.open(file) as pdf:
        return "\n".join(page.extract_text() or "" for page in pdf.pages)


def _table_text(table: Table):
    seen = set()  # merged cells repeat, which would inflate term counts
    for row in table.rows:
        for cell in row.cells:
            if cell._tc not in seen:
                seen.add(cell._tc)
                yield cell.text
                for nested in cell.tables:
                    yield from _table_text(nested)


def extract_docx(file) -> str:
    doc = Document(file)
    parts = [p.text for p in doc.paragraphs]
    for table in doc.tables:
        parts.extend(_table_text(table))
    return "\n".join(parts)


def extract_text(name: str, file) -> tuple[str, str]:
    readers = {".pdf": extract_pdf, ".docx": extract_docx}
    reader = readers.get(Path(name).suffix.lower())
    if reader is None:
        return "", "Unsupported file type. Upload a PDF or DOCX."
    try:
        return reader(file), ""
    except Exception as exc:  # one bad file must not stop the batch
        return "", f"Could not read file (corrupt or password-protected?). {type(exc).__name__}"


def analyse_text(text: str) -> dict:
    words = len(text.split())
    return {"characters": len(text), "words": words, "image_only_suspected": words < MIN_WORDS}


def clean(text: str) -> str:
    text = re.sub(r"[^a-z0-9+#.\-\s]", " ", text.lower())
    tokens = (tok.strip("-").rstrip(".") for tok in text.split())
    return " ".join(t for t in tokens if t)


def rank_candidates(job_description: str, names: list, texts: list,
                    shortlist_size: int = 3) -> pd.DataFrame:
    jd = clean(job_description)
    if not jd:
        raise ValueError("Job description is empty.")

    vectorizer = TfidfVectorizer(stop_words="english", token_pattern=TOKEN_PATTERN)
    # Checked on the JD alone: resume terms would otherwise mask a stop-word-only JD.
    if not vectorizer.build_analyzer()(jd):
        raise ValueError(NO_TERMS)

    readable = [(n, c) for n, t in zip(names, texts) if (c := clean(t))]
    if not readable:
        return pd.DataFrame(columns=COLUMNS)

    try:
        X = vectorizer.fit_transform([jd] + [c for _, c in readable])
    except ValueError as exc:
        raise ValueError(NO_TERMS) from exc

    scores = cosine_similarity(X[0], X[1:]).ravel() * 100
    terms = vectorizer.get_feature_names_out()
    records = []
    for i, ((name, _), score) in enumerate(zip(readable, scores), start=1):
        shared = X[0].multiply(X[i]).tocoo()  # per-term contribution to the score
        top = sorted(zip(shared.col, shared.data), key=lambda p: (-p[1], terms[p[0]]))[:8]
        records.append({"File": name, "Match %": round(float(score), 2),
                        "Matched Terms": [str(terms[c]) for c, _ in top]})

    df = pd.DataFrame(records).sort_values("Match %", ascending=False, kind="stable")
    df = df.reset_index(drop=True)
    df["Rank"] = df.index + 1
    df["Status"] = ["Shortlisted" if r <= shortlist_size else "Not shortlisted" for r in df["Rank"]]
    return df[COLUMNS]


def precision_recall_at_k(ranked_ids: list, relevant: set, k: int) -> tuple[float, float]:
    if k < 1:
        raise ValueError("k must be at least 1.")
    hits = len(set(ranked_ids[:k]) & relevant)
    return hits / k, hits / len(relevant) if relevant else 0.0
