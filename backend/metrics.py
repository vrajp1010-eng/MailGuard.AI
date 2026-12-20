import json
import re
from collections import Counter
from pathlib import Path

import joblib
import pandas as pd
from sklearn.metrics import accuracy_score, confusion_matrix, precision_score, recall_score, f1_score
from sklearn.model_selection import train_test_split

from preprocessing import combine_email

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "spam_model.pkl"
DATASET_PATH = BASE_DIR.parent / "dataset" / "emails.csv"
METRICS_PATH = BASE_DIR / "model_metrics.json"

STOPWORDS = {
    "the", "and", "for", "that", "this", "with", "you", "your", "are", "from",
    "have", "has", "was", "were", "will", "not", "but", "can", "all", "our",
    "out", "get", "one", "more", "about", "just", "into", "been", "they",
    "their", "them", "who", "what", "when", "where", "which", "would", "could",
    "should", "there", "here", "his", "her", "its", "how", "any", "also",
    "than", "then", "only", "very", "over", "such", "after", "some", "other",
    "most", "time", "like", "know", "make", "take", "may", "now", "use",
    "subject", "body", "url", "email", "http", "https", "www", "com", "net",
    "org", "html", "nbsp", "font", "size", "color", "width", "height", "border",
    "align", "center", "table", "style", "href", "src", "img", "br", "td", "tr",
    "div", "span", "content", "type", "text", "plain", "charset", "date", "sent",
    "mail", "message", "please", "want", "need", "don", "doesn", "didn", "won",
    "isn", "aren", "had", "did", "does", "doing", "going", "being", "having",
}


def compute_common_spam_words(df, limit: int = 8):
    spam_rows = df[df["label"] == "spam"]
    counts = Counter()

    for _, row in spam_rows.iterrows():
        cleaned = combine_email(row["subject"], row["body"])
        tokens = re.findall(r"\b[a-z]{3,}\b", cleaned)
        # Count each word once per email (document frequency) so one noisy email can't skew the chart
        unique_tokens = {t for t in tokens if t not in STOPWORDS}
        counts.update(unique_tokens)

    return [
        {"word": word, "count": int(count)}
        for word, count in counts.most_common(limit)
    ]


def compute_and_cache_metrics(force: bool = False):
    if METRICS_PATH.exists() and not force:
        try:
            with open(METRICS_PATH, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            pass

    if not MODEL_PATH.exists() or not DATASET_PATH.exists():
        return None

    df = pd.read_csv(DATASET_PATH)
    df = df.dropna(subset=["label", "subject", "body"])
    df["label"] = df["label"].str.lower().str.strip()
    df = df[df["label"].isin(["spam", "ham"])]
    df["email_text"] = df.apply(
        lambda row: combine_email(row["subject"], row["body"]), axis=1
    )

    _, X_test, _, y_test = train_test_split(
        df["email_text"],
        df["label"],
        test_size=0.2,
        random_state=42,
        stratify=df["label"],
    )

    model = joblib.load(MODEL_PATH)
    predictions = model.predict(X_test)

    cm = confusion_matrix(y_test, predictions, labels=["ham", "spam"])
    true_safe, false_spam = int(cm[0][0]), int(cm[0][1])
    missed_spam, true_spam = int(cm[1][0]), int(cm[1][1])

    metrics = {
        "accuracy": round(float(accuracy_score(y_test, predictions)) * 100, 2),
        "spam_precision": round(float(precision_score(y_test, predictions, pos_label="spam")) * 100, 2),
        "spam_recall": round(float(recall_score(y_test, predictions, pos_label="spam")) * 100, 2),
        "spam_f1": round(float(f1_score(y_test, predictions, pos_label="spam")) * 100, 2),
        "dataset_size": int(len(df)),
        "dataset_spam_count": int((df["label"] == "spam").sum()),
        "dataset_safe_count": int((df["label"] == "ham").sum()),
        "test_set_size": int(len(y_test)),
        "confusion_matrix": {
            "true_spam": true_spam,
            "true_safe": true_safe,
            "missed_spam": missed_spam,
            "false_spam": false_spam,
        },
        "dataset_spam_words": compute_common_spam_words(df, limit=8),
    }

    with open(METRICS_PATH, "w", encoding="utf-8") as f:
        json.dump(metrics, f, indent=2)

    return metrics

