import sqlite3
import sys
from pathlib import Path
from typing import Optional

import joblib
from fastapi import Depends, FastAPI, Header, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

BASE_DIR = Path(__file__).resolve().parent
if str(BASE_DIR) not in sys.path:
    sys.path.insert(0, str(BASE_DIR))

try:
    from auth import (
        create_session_token,
        hash_password,
        hash_session_token,
        is_valid_email,
        verify_password,
    )
    from explain import analyze_sender, explain_prediction
    from metrics import compute_and_cache_metrics
    from preprocessing import combine_email
    from storage import (
        create_session,
        create_user,
        delete_session,
        get_analysis,
        get_history_stats,
        get_user_by_email,
        get_user_by_session_hash,
        init_db,
        list_analyses,
        save_analysis,
        set_feedback,
    )
except ImportError:
    from backend.auth import (
        create_session_token,
        hash_password,
        hash_session_token,
        is_valid_email,
        verify_password,
    )
    from backend.explain import analyze_sender, explain_prediction
    from backend.metrics import compute_and_cache_metrics
    from backend.preprocessing import combine_email
    from backend.storage import (
        create_session,
        create_user,
        delete_session,
        get_analysis,
        get_history_stats,
        get_user_by_email,
        get_user_by_session_hash,
        init_db,
        list_analyses,
        save_analysis,
        set_feedback,
    )

MODEL_PATH = BASE_DIR / "spam_model.pkl"

app = FastAPI(
    title="MailGuard AI",
    description="NLP Spam and Ham Email Detection API with User Accounts and Private History",
    version="3.0.0",
)

# Comprehensive CORS setup so frontend works from any local host/port
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
    ],
    allow_origin_regex=r"https?://(localhost|127\.0\.0\.1)(:\d+)?",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Ensure SQLite database tables exist
init_db()

# Load trained model
model = None
if MODEL_PATH.exists():
    try:
        model = joblib.load(MODEL_PATH)
    except Exception as e:
        print(f"Warning: Failed to load model at {MODEL_PATH}: {e}")
else:
    print(f"Warning: Model not found at {MODEL_PATH}. Please run train_model.py first.")


# =========================================================
# Request Models
# =========================================================
class RegisterRequest(BaseModel):
    full_name: str = Field(..., description="User's full name")
    email: str = Field(..., description="User's email address")
    password: str = Field(..., description="Account password")
    confirm_password: str = Field(..., description="Password confirmation")


class LoginRequest(BaseModel):
    email: str = Field(..., description="Registered email address")
    password: str = Field(..., description="Account password")


class EmailRequest(BaseModel):
    sender: str = Field(default="", description="Sender email address")
    subject: str = Field(default="", description="Email subject line")
    body: str = Field(default="", description="Email body text")


class FeedbackRequest(BaseModel):
    feedback: Optional[str] = Field(
        default=None,
        description="Set to 'wrong_result' to flag an incorrect prediction, or null to clear.",
    )


# =========================================================
# Auth Dependency
# =========================================================
def _extract_bearer_token(authorization: Optional[str]) -> Optional[str]:
    if not authorization:
        return None
    parts = authorization.strip().split(" ", 1)
    if len(parts) != 2 or parts[0].lower() != "bearer":
        return None
    return parts[1].strip() or None


def get_current_user(authorization: Optional[str] = Header(default=None)):
    raw_token = _extract_bearer_token(authorization)
    if not raw_token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required. Please log in.",
        )

    token_hash = hash_session_token(raw_token)
    user = get_user_by_session_hash(token_hash)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Your session has expired or is invalid. Please log in again.",
        )
    return user


# =========================================================
# Public Endpoints
# =========================================================
@app.get("/")
def home():
    return {
        "status": "online",
        "service": "MailGuard AI API",
        "model_loaded": model is not None,
        "classes": list(model.classes_) if model is not None else [],
    }


@app.get("/health")
def health():
    return {
        "status": "healthy" if model is not None else "degraded",
        "model_loaded": model is not None,
    }


@app.post("/auth/register", status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest):
    full_name = (payload.full_name or "").strip()
    email = (payload.email or "").strip().lower()
    password = payload.password or ""
    confirm_password = payload.confirm_password or ""

    if len(full_name) < 2:
        raise HTTPException(
            status_code=400,
            detail="Please enter your full name (at least 2 characters).",
        )
    if not is_valid_email(email):
        raise HTTPException(
            status_code=400,
            detail="Please enter a valid email address.",
        )
    if len(password) < 8:
        raise HTTPException(
            status_code=400,
            detail="Password must be at least 8 characters long.",
        )
    if password != confirm_password:
        raise HTTPException(
            status_code=400,
            detail="Password and Confirm Password do not match.",
        )
    if get_user_by_email(email):
        raise HTTPException(
            status_code=409,
            detail="An account with this email address already exists.",
        )

    pw_hash = hash_password(password)
    try:
        user = create_user(full_name=full_name, email=email, password_hash=pw_hash)
    except sqlite3.IntegrityError:
        raise HTTPException(
            status_code=409,
            detail="An account with this email address already exists.",
        )

    raw_token, token_hash, expires_at = create_session_token()
    create_session(user["id"], token_hash, expires_at)

    return {
        "token": raw_token,
        "user": user,
    }


@app.post("/auth/login")
def login(payload: LoginRequest):
    email = (payload.email or "").strip().lower()
    password = payload.password or ""

    if not email or not password:
        raise HTTPException(
            status_code=400,
            detail="Please enter both your email address and password.",
        )

    user_row = get_user_by_email(email)
    if not user_row or not verify_password(password, user_row["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email address or password.",
        )

    raw_token, token_hash, expires_at = create_session_token()
    create_session(user_row["id"], token_hash, expires_at)

    return {
        "token": raw_token,
        "user": {
            "id": user_row["id"],
            "full_name": user_row["full_name"],
            "email": user_row["email"],
            "created_at": user_row["created_at"],
        },
    }


@app.post("/auth/logout")
def logout(authorization: Optional[str] = Header(default=None)):
    raw_token = _extract_bearer_token(authorization)
    if raw_token:
        delete_session(hash_session_token(raw_token))
    return {"message": "Logged out successfully."}


# =========================================================
# Protected Endpoints (Strict User Isolation Enforced)
# =========================================================
@app.get("/auth/me")
def get_me(current_user: dict = Depends(get_current_user)):
    user_stats = get_history_stats(current_user["id"])
    return {
        **current_user,
        "total_checked": user_stats["total_checked"],
        "spam_count": user_stats["spam_count"],
        "safe_count": user_stats["safe_count"],
    }


@app.get("/stats")
def get_stats(current_user: dict = Depends(get_current_user)):
    history_stats = get_history_stats(current_user["id"])
    model_metrics = compute_and_cache_metrics()
    return {
        "history": history_stats,
        "model": model_metrics,
    }


@app.get("/history")
def get_history(limit: int = 100, current_user: dict = Depends(get_current_user)):
    safe_limit = max(1, min(limit, 500))
    return {"items": list_analyses(user_id=current_user["id"], limit=safe_limit)}


@app.get("/history/{record_id}")
def get_history_item(record_id: int, current_user: dict = Depends(get_current_user)):
    item = get_analysis(user_id=current_user["id"], record_id=record_id)
    if item is None:
        raise HTTPException(status_code=404, detail="History record not found.")
    return item


@app.post("/history/{record_id}/feedback")
def update_history_feedback(
    record_id: int,
    payload: FeedbackRequest,
    current_user: dict = Depends(get_current_user),
):
    if payload.feedback not in (None, "wrong_result"):
        raise HTTPException(
            status_code=400,
            detail="Invalid feedback value. Use 'wrong_result' or null.",
        )
    updated = set_feedback(
        user_id=current_user["id"],
        record_id=record_id,
        feedback=payload.feedback,
    )
    if updated is None:
        raise HTTPException(status_code=404, detail="History record not found.")
    return updated


@app.post("/analyze")
def analyze_email(
    email: EmailRequest,
    current_user: dict = Depends(get_current_user),
):
    global model

    if model is None:
        if MODEL_PATH.exists():
            try:
                model = joblib.load(MODEL_PATH)
            except Exception as e:
                raise HTTPException(
                    status_code=500,
                    detail=f"Model could not be loaded: {str(e)}",
                )
        else:
            raise HTTPException(
                status_code=503,
                detail="Model file not found. Please run train_model.py to generate spam_model.pkl.",
            )

    subject = (email.subject or "").strip()
    body = (email.body or "").strip()
    sender = (email.sender or "").strip()

    if not subject and not body:
        raise HTTPException(
            status_code=400,
            detail="Please provide at least a subject or body for analysis.",
        )

    email_text = combine_email(subject, body)

    prediction = model.predict([email_text])[0]
    probabilities = model.predict_proba([email_text])[0]

    classes = list(model.classes_)
    spam_idx = classes.index("spam") if "spam" in classes else 1

    spam_prob = float(probabilities[spam_idx])
    spam_pct = round(spam_prob * 100, 1)
    ham_pct = round(100.0 - spam_pct, 1)

    explanation = explain_prediction(model, email_text)
    sender_analysis = analyze_sender(sender)

    record = save_analysis(
        user_id=current_user["id"],
        sender=sender,
        subject=subject,
        body=body,
        prediction=prediction.upper(),
        spam_probability=spam_pct,
        ham_probability=ham_pct,
        explanation=explanation,
    )

    return {
        "id": record["id"],
        "checked_at": record["checked_at"],
        "feedback": record["feedback"],
        "prediction": prediction.upper(),
        "spam_probability": spam_pct,
        "ham_probability": ham_pct,
        "explanation": explanation,
        "sender_analysis": sender_analysis,
        "subject": subject,
        "body": body,
        "sender": sender,
    }
