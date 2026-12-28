import re
from fastapi import APIRouter, Header, HTTPException
from pydantic import BaseModel

from app.db import create_user, get_user_by_id, get_user_by_username
from app.session import create_access_token, decode_access_token, hash_password, verify_password

router = APIRouter(prefix="/api/auth", tags=["Member Authentication"])


class RegisterRequest(BaseModel):
    username: str
    password: str
    display_name: str = ""
    role: str = "member"


class LoginRequest(BaseModel):
    username: str
    password: str


def _public_user(user: dict) -> dict:
    uid = int(user["id"])
    return {
        "id": uid,
        "username": user["username"],
        "display_name": user["display_name"],
        "role": user["role"],
        "session_id": f"user_{uid}",
    }


@router.post("/register")
def register_member(req: RegisterRequest):
    username = re.sub(r"[^a-zA-Z0-9_.-]", "", req.username.strip().lower())
    if len(username) < 3 or len(username) > 32:
        raise HTTPException(
            status_code=400,
            detail="Username must be 3–32 characters (letters, numbers, _, -, .).",
        )
    if len(req.password) < 4 or len(req.password) > 100:
        raise HTTPException(status_code=400, detail="Password must be at least 4 characters.")

    if get_user_by_username(username):
        raise HTTPException(status_code=409, detail="Username already registered. Please log in instead.")

    role = "trainer" if req.role.strip().lower() == "trainer" else "member"
    display_name = (req.display_name or username).strip()[:50]
    saved = create_user(
        username=username,
        display_name=display_name,
        role=role,
        password_hash=hash_password(req.password),
    )
    pub = _public_user(saved)
    token = create_access_token(
        user_id=pub["id"],
        username=pub["username"],
        display_name=pub["display_name"],
        role=pub["role"],
    )
    return {"token": token, "user": pub}


@router.post("/login")
def login_member(req: LoginRequest):
    username = req.username.strip().lower()
    user = get_user_by_username(username)
    if not user or not verify_password(req.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid username or password.")

    pub = _public_user(user)
    token = create_access_token(
        user_id=pub["id"],
        username=pub["username"],
        display_name=pub["display_name"],
        role=pub["role"],
    )
    return {"token": token, "user": pub}


@router.get("/me")
def current_member(authorization: str | None = Header(default=None)):
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=401, detail="Missing authentication token.")
    claims = decode_access_token(authorization[7:].strip())
    if not claims or not claims.get("uid"):
        raise HTTPException(status_code=401, detail="Invalid or expired token.")
    user = get_user_by_id(int(claims["uid"]))
    if not user:
        raise HTTPException(status_code=404, detail="Member account not found.")
    return {"user": _public_user(user)}
