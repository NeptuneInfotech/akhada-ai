import base64
import hashlib
import hmac
import json
import os
import re
import time
from fastapi import Header, Query

from app.config import get_settings


def _signing_key() -> bytes:
    secret = get_settings().sarvam_api_key or "akhada-local-dev-signing-secret"
    return hashlib.sha256(f"akhada_jwt_{secret}".encode("utf-8")).digest()


def hash_password(password: str) -> str:
    salt = os.urandom(16)
    dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, 120_000)
    return f"pbkdf2_sha256${salt.hex()}${dk.hex()}"


def verify_password(password: str, stored_hash: str) -> bool:
    try:
        algo, salt_hex, dk_hex = stored_hash.split("$", 2)
        if algo != "pbkdf2_sha256":
            return False
        salt = bytes.fromhex(salt_hex)
        expected = bytes.fromhex(dk_hex)
        candidate = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, 120_000)
        return hmac.compare_digest(candidate, expected)
    except Exception:
        return False


def create_access_token(*, user_id: int, username: str, display_name: str, role: str) -> str:
    payload = {
        "uid": user_id,
        "u": username,
        "name": display_name,
        "role": role,
        "exp": int(time.time()) + 30 * 24 * 3600,
    }
    raw = base64.urlsafe_b64encode(json.dumps(payload, separators=(",", ":")).encode("utf-8")).decode("ascii").rstrip("=")
    sig = base64.urlsafe_b64encode(hmac.new(_signing_key(), raw.encode("ascii"), hashlib.sha256).digest()).decode("ascii").rstrip("=")
    return f"{raw}.{sig}"


def decode_access_token(token: str | None) -> dict | None:
    if not token or "." not in token:
        return None
    try:
        raw, sig = token.split(".", 1)
        expected_sig = base64.urlsafe_b64encode(
            hmac.new(_signing_key(), raw.encode("ascii"), hashlib.sha256).digest()
        ).decode("ascii").rstrip("=")
        if not hmac.compare_digest(sig, expected_sig):
            return None
        padded = raw + "=" * (-len(raw) % 4)
        data = json.loads(base64.urlsafe_b64decode(padded.encode("ascii")).decode("utf-8"))
        if int(data.get("exp", 0)) < int(time.time()):
            return None
        return data
    except Exception:
        return None


def normalize_session_id(raw: str | None) -> str:
    clean = re.sub(r"[^a-zA-Z0-9_-]", "", (raw or "").strip())[:48]
    return clean or "demo"


def get_session_id(
    authorization: str | None = Header(default=None),
    x_akhada_session: str | None = Header(default=None, alias="X-Akhada-Session"),
    session_id: str | None = Query(default=None),
) -> str:
    if authorization and authorization.lower().startswith("bearer "):
        token = authorization[7:].strip()
        claims = decode_access_token(token)
        if claims and claims.get("uid"):
            return f"user_{int(claims['uid'])}"
    return normalize_session_id(x_akhada_session or session_id)
