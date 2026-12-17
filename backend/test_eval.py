"""Run: python test_eval.py"""
import io

from docx import Document

from screening import clean, extract_text, precision_recall_at_k, rank_candidates

JD = """We are hiring a machine learning engineer with Python, NLP and scikit-learn
experience. Build text classification models, TF-IDF pipelines, data preprocessing
with pandas and numpy, model evaluation, and deploy REST APIs."""

PROFILES = {
    "C1": "Machine learning graduate focused on NLP. Built text classification models in Python "
          "using scikit-learn, TF-IDF, pandas and numpy, with careful model evaluation.",
    "C2": "Data analyst skilled in Excel, SQL, Tableau and Power BI. Created sales dashboards, "
          "monthly reporting and stakeholder presentations for retail business teams.",
    "C3": "ML engineer who develops natural language understanding systems. Trains predictive "
          "algorithms, engineers features from documents and ships inference services to production.",
    "C4": "Java backend developer experienced with Spring Boot, Hibernate, microservices, Kafka "
          "and Oracle databases. Designed payment services and maintained CI/CD pipelines.",
    "C5": "Sales executive. Python machine learning NLP scikit-learn Python machine learning. "
          "Managed client accounts, exceeded revenue targets and negotiated regional contracts.",
    "C6": "Python developer with machine learning coursework. Wrote REST APIs, used pandas and "
          "numpy for data preprocessing, and completed a scikit-learn classification project.",
}
RELEVANT = {"C1", "C3", "C6"}

df = rank_candidates(JD, list(PROFILES), list(PROFILES.values()), 3)
print(df.to_string(index=False), "\n")
for k in range(1, 7):
    p, r = precision_recall_at_k(df["File"].tolist(), RELEVANT, k)
    print(f"K={k}  Precision={p:.2f}  Recall={r:.2f}")

assert clean("C++, C#, Node.js and scikit-learn.") == "c++ c# node.js and scikit-learn"

for bad_jd in ("", "the and of is to"):
    try:
        rank_candidates(bad_jd, ["a"], [PROFILES["C1"]])
    except ValueError:
        pass
    else:
        raise AssertionError(f"Expected ValueError for {bad_jd!r}")

same = rank_candidates(JD, ["a", "b"], [PROFILES["C1"]] * 2)
assert same["Match %"].nunique() == 1 and same["File"].tolist() == ["a", "b"]

doc, buffer = Document(), io.BytesIO()
doc.add_table(rows=1, cols=1).cell(0, 0).text = "TableSkill"
doc.save(buffer)
buffer.seek(0)
assert "TableSkill" in extract_text("cv.DOCX", buffer)[0]
assert extract_text("bad.pdf", io.BytesIO(b"not a pdf"))[1]
assert extract_text("cv.txt", io.BytesIO(b"x"))[1]

print("\nAll edge-case checks passed.")
