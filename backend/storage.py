import json
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "mailguard.db"


@contextmanager
def _connect():
    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    try:
        yield conn
    finally:
        conn.close()


def init_db():
    with _connect() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                full_name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE COLLATE NOCASE,
                password_hash TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
            """
        )

        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS sessions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                token_hash TEXT NOT NULL UNIQUE,
                created_at TEXT NOT NULL,
                expires_at TEXT NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
            )
            """
        )

        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS analyses (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER,
                sender TEXT NOT NULL DEFAULT '',
                subject TEXT NOT NULL DEFAULT '',
                body TEXT NOT NULL DEFAULT '',
                prediction TEXT NOT NULL,
                spam_probability REAL NOT NULL,
                ham_probability REAL NOT NULL,
                spam_signals TEXT NOT NULL DEFAULT '[]',
                ham_signals TEXT NOT NULL DEFAULT '[]',
                suspicious_phrases TEXT NOT NULL DEFAULT '[]',
                checked_at TEXT NOT NULL,
                feedback TEXT DEFAULT NULL,
                FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
            )
            """
        )

        # Safe migration for pre-auth databases that lacked the user_id column.
        # Legacy rows keep user_id = NULL so they are never exposed to any user account.
        columns = {
            row["name"]
            for row in conn.execute("PRAGMA table_info(analyses)").fetchall()
        }
        if "user_id" not in columns:
            conn.execute("ALTER TABLE analyses ADD COLUMN user_id INTEGER DEFAULT NULL")

        conn.execute(
            "CREATE INDEX IF NOT EXISTS idx_analyses_user_id ON analyses (user_id)"
        )
        conn.execute(
            "CREATE INDEX IF NOT EXISTS idx_sessions_token_hash ON sessions (token_hash)"
        )
        conn.commit()


# =========================================================
# User & Session Management
# =========================================================
def _user_to_public_dict(row):
    return {
        "id": row["id"],
        "full_name": row["full_name"],
        "email": row["email"],
        "created_at": row["created_at"],
    }


def get_user_by_email(email: str):
    init_db()
    normalized = email.strip().lower()
    with _connect() as conn:
        row = conn.execute(
            "SELECT * FROM users WHERE lower(email) = ?",
            (normalized,),
        ).fetchone()
    return dict(row) if row else None


def get_user_by_id(user_id: int):
    init_db()
    with _connect() as conn:
        row = conn.execute(
            "SELECT id, full_name, email, created_at FROM users WHERE id = ?",
            (user_id,),
        ).fetchone()
    return _user_to_public_dict(row) if row else None


def create_user(full_name: str, email: str, password_hash: str):
    init_db()
    created_at = datetime.now(timezone.utc).isoformat()
    normalized_email = email.strip().lower()
    clean_name = full_name.strip()

    with _connect() as conn:
        cursor = conn.execute(
            """
            INSERT INTO users (full_name, email, password_hash, created_at)
            VALUES (?, ?, ?, ?)
            """,
            (clean_name, normalized_email, password_hash, created_at),
        )
        user_id = cursor.lastrowid
        conn.commit()
        row = conn.execute(
            "SELECT id, full_name, email, created_at FROM users WHERE id = ?",
            (user_id,),
        ).fetchone()
    return _user_to_public_dict(row)


def create_session(user_id: int, token_hash: str, expires_at: str):
    init_db()
    created_at = datetime.now(timezone.utc).isoformat()
    with _connect() as conn:
        conn.execute(
            """
            INSERT INTO sessions (user_id, token_hash, created_at, expires_at)
            VALUES (?, ?, ?, ?)
            """,
            (user_id, token_hash, created_at, expires_at),
        )
        conn.commit()


def get_user_by_session_hash(token_hash: str):
    init_db()
    now_iso = datetime.now(timezone.utc).isoformat()
    with _connect() as conn:
        row = conn.execute(
            """
            SELECT u.id, u.full_name, u.email, u.created_at, s.expires_at
            FROM sessions s
            INNER JOIN users u ON u.id = s.user_id
            WHERE s.token_hash = ?
            """,
            (token_hash,),
        ).fetchone()

        if not row:
            return None

        if row["expires_at"] <= now_iso:
            conn.execute("DELETE FROM sessions WHERE token_hash = ?", (token_hash,))
            conn.commit()
            return None

    return {
        "id": row["id"],
        "full_name": row["full_name"],
        "email": row["email"],
        "created_at": row["created_at"],
    }


def delete_session(token_hash: str):
    init_db()
    with _connect() as conn:
        conn.execute("DELETE FROM sessions WHERE token_hash = ?", (token_hash,))
        conn.commit()


# =========================================================
# Strictly User-Scoped Email Analyses & Stats
# =========================================================
def _row_to_dict(row):
    return {
        "id": row["id"],
        "user_id": row["user_id"],
        "sender": row["sender"],
        "subject": row["subject"],
        "body": row["body"],
        "prediction": row["prediction"],
        "spam_probability": row["spam_probability"],
        "ham_probability": row["ham_probability"],
        "explanation": {
            "spam_signals": json.loads(row["spam_signals"] or "[]"),
            "ham_signals": json.loads(row["ham_signals"] or "[]"),
            "suspicious_phrases": json.loads(row["suspicious_phrases"] or "[]"),
        },
        "checked_at": row["checked_at"],
        "feedback": row["feedback"],
    }


def save_analysis(
    user_id: int,
    sender: str,
    subject: str,
    body: str,
    prediction: str,
    spam_probability: float,
    ham_probability: float,
    explanation: dict,
):
    init_db()
    checked_at = datetime.now(timezone.utc).isoformat()
    with _connect() as conn:
        cursor = conn.execute(
            """
            INSERT INTO analyses (
                user_id, sender, subject, body, prediction,
                spam_probability, ham_probability,
                spam_signals, ham_signals, suspicious_phrases,
                checked_at, feedback
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)
            """,
            (
                user_id,
                sender,
                subject,
                body,
                prediction,
                spam_probability,
                ham_probability,
                json.dumps(explanation.get("spam_signals", [])),
                json.dumps(explanation.get("ham_signals", [])),
                json.dumps(explanation.get("suspicious_phrases", [])),
                checked_at,
            ),
        )
        record_id = cursor.lastrowid
        conn.commit()
        row = conn.execute(
            "SELECT * FROM analyses WHERE id = ? AND user_id = ?",
            (record_id, user_id),
        ).fetchone()
    return _row_to_dict(row)


def list_analyses(user_id: int, limit: int = 100):
    init_db()
    with _connect() as conn:
        rows = conn.execute(
            "SELECT * FROM analyses WHERE user_id = ? ORDER BY id DESC LIMIT ?",
            (user_id, limit),
        ).fetchall()
    return [_row_to_dict(row) for row in rows]


def get_analysis(user_id: int, record_id: int):
    init_db()
    with _connect() as conn:
        row = conn.execute(
            "SELECT * FROM analyses WHERE id = ? AND user_id = ?",
            (record_id, user_id),
        ).fetchone()
    return _row_to_dict(row) if row else None


def set_feedback(user_id: int, record_id: int, feedback: str | None):
    init_db()
    with _connect() as conn:
        cursor = conn.execute(
            "UPDATE analyses SET feedback = ? WHERE id = ? AND user_id = ?",
            (feedback, record_id, user_id),
        )
        conn.commit()
        if cursor.rowcount == 0:
            return None
        row = conn.execute(
            "SELECT * FROM analyses WHERE id = ? AND user_id = ?",
            (record_id, user_id),
        ).fetchone()
    return _row_to_dict(row)


def get_history_stats(user_id: int):
    init_db()
    with _connect() as conn:
        rows = conn.execute(
            "SELECT prediction, spam_signals, feedback FROM analyses WHERE user_id = ?",
            (user_id,),
        ).fetchall()

    total_checked = len(rows)
    spam_count = sum(1 for r in rows if r["prediction"].upper() == "SPAM")
    safe_count = total_checked - spam_count

    spam_percentage = round((spam_count / total_checked) * 100, 1) if total_checked > 0 else 0.0
    safe_percentage = round((safe_count / total_checked) * 100, 1) if total_checked > 0 else 0.0

    word_counts = {}
    wrong_reports = 0
    user_missed_spam = 0
    user_false_spam = 0

    for r in rows:
        is_spam = r["prediction"].upper() == "SPAM"
        if r["feedback"] == "wrong_result":
            wrong_reports += 1
            if is_spam:
                user_false_spam += 1
            else:
                user_missed_spam += 1
        if is_spam:
            try:
                signals = json.loads(r["spam_signals"] or "[]")
            except json.JSONDecodeError:
                signals = []
            for sig in signals:
                word = str(sig.get("word", "")).strip().lower()
                if word and word not in ("subject", "body", "url", "email") and len(word) > 2:
                    word_counts[word] = word_counts.get(word, 0) + 1

    top_checked_spam_words = [
        {"word": word, "count": count}
        for word, count in sorted(word_counts.items(), key=lambda x: x[1], reverse=True)[:8]
    ]

    return {
        "total_checked": total_checked,
        "spam_count": spam_count,
        "safe_count": safe_count,
        "spam_percentage": spam_percentage,
        "safe_percentage": safe_percentage,
        "wrong_reports": wrong_reports,
        "user_confusion": {
            "has_feedback": wrong_reports > 0,
            "wrong_reports": wrong_reports,
            "missed_spam": user_missed_spam,
            "false_spam": user_false_spam,
        },
        "analyzed_spam_words": top_checked_spam_words,
    }
