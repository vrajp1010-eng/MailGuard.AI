import hashlib
import hmac
import os
import re
import secrets
from datetime import datetime, timedelta, timezone
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
ENV_PATH = BASE_DIR / ".env"

PBKDF2_ITERATIONS = 200_000
EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def _load_env_file():
    """Load simple KEY=VALUE entries from backend/.env without overriding OS env vars."""
    if not ENV_PATH.exists():
        return
    try:
        for raw_line in ENV_PATH.read_text(encoding="utf-8").splitlines():
            line = raw_line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, value = line.split("=", 1)
            key = key.strip()
            value = value.strip().strip('"').strip("'")
            if key and key not in os.environ:
                os.environ[key] = value
    except OSError:
        pass


_load_env_file()

_configured_secret = os.environ.get("MAILGUARD_SECRET_KEY", "").strip()
if _configured_secret and _configured_secret != "replace-with-a-long-random-secret-key":
    SECRET_KEY = _configured_secret
else:
    # Ephemeral fallback for local dev when MAILGUARD_SECRET_KEY is not yet configured.
    # Set MAILGUARD_SECRET_KEY in backend/.env so sessions persist across server restarts.
    SECRET_KEY = secrets.token_hex(32)
    print(
        "Notice: MAILGUARD_SECRET_KEY is not set in environment or backend/.env. "
        "Using a temporary session key for this run."
    )

try:
    SESSION_DAYS = max(1, int(os.environ.get("MAILGUARD_SESSION_DAYS", "7")))
except ValueError:
    SESSION_DAYS = 7


def hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)
    digest = hashlib.pbkdf2_hmac(
        "sha256",
        password.encode("utf-8"),
        salt,
        PBKDF2_ITERATIONS,
    )
    return f"pbkdf2_sha256${PBKDF2_ITERATIONS}${salt.hex()}${digest.hex()}"


def verify_password(password: str, stored_hash: str) -> bool:
    try:
        algorithm, iter_str, salt_hex, hash_hex = stored_hash.split("$", 3)
        if algorithm != "pbkdf2_sha256":
            return False
        iterations = int(iter_str)
        salt = bytes.fromhex(salt_hex)
        expected = bytes.fromhex(hash_hex)
    except (ValueError, TypeError):
        return False

    computed = hashlib.pbkdf2_hmac(
        "sha256",
        password.encode("utf-8"),
        salt,
        iterations,
    )
    return hmac.compare_digest(computed, expected)


def create_session_token() -> tuple[str, str, str]:
    """Return (raw_token, token_hash, expires_at_iso)."""
    raw_token = secrets.token_urlsafe(32)
    token_hash = hash_session_token(raw_token)
    expires_at = (datetime.now(timezone.utc) + timedelta(days=SESSION_DAYS)).isoformat()
    return raw_token, token_hash, expires_at


def hash_session_token(raw_token: str) -> str:
    return hmac.new(
        SECRET_KEY.encode("utf-8"),
        raw_token.encode("utf-8"),
        hashlib.sha256,
    ).hexdigest()


def is_valid_email(email: str) -> bool:
    return bool(email and EMAIL_REGEX.match(email.strip()))

