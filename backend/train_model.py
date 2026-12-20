print("TRAINING SCRIPT STARTED")
import pandas as pd
import joblib

from pathlib import Path

from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression

from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix
)

from preprocessing import combine_email


BASE_DIR = Path(__file__).resolve().parent

DATASET_PATH = BASE_DIR.parent / "dataset" / "emails.csv"

MODEL_PATH = BASE_DIR / "spam_model.pkl"


def train_model():

    df = pd.read_csv(DATASET_PATH)

    df = df.dropna(
        subset=["label", "subject", "body"]
    )

    df["label"] = df["label"].str.lower().str.strip()

    df = df[df["label"].isin(["spam", "ham"])]

    df["email_text"] = df.apply(
        lambda row: combine_email(
            row["subject"],
            row["body"]
        ),
        axis=1
    )

    X = df["email_text"]

    y = df["label"]

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.2,
        random_state=42,
        stratify=y
    )

    model = Pipeline([

        (
            "tfidf",

            TfidfVectorizer(
                ngram_range=(1, 2),
                max_features=30000,
                sublinear_tf=True
            )
        ),

        (
            "classifier",

            LogisticRegression(
                max_iter=1000,
                class_weight="balanced"
            )
        )

    ])

    print("Training NLP model...")

    model.fit(
        X_train,
        y_train
    )

    predictions = model.predict(X_test)

    accuracy = accuracy_score(
        y_test,
        predictions
    )

    print("\nAccuracy:", round(accuracy * 100, 2), "%")

    print("\nClassification Report:")

    print(
        classification_report(
            y_test,
            predictions
        )
    )

    print("\nConfusion Matrix:")

    print(
        confusion_matrix(
            y_test,
            predictions,
            labels=["ham", "spam"]
        )
    )

    joblib.dump(
        model,
        MODEL_PATH
    )

    print("\nModel saved successfully!")

    print("Location:", MODEL_PATH)

print("TRAINING FUNCTION READY")

if __name__ == "__main__":
    print("MAIN BLOCK EXECUTED")
    train_model()
