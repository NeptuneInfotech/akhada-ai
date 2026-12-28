import re
from fastapi import Header, Query


def normalize_session_id(raw: str | None) -> str:
    clean = re.sub(r"[^a-zA-Z0-9_-]", "", (raw or "").strip())[:48]
    return clean or "demo"


def get_session_id(
    x_akhada_session: str | None = Header(default=None, alias="X-Akhada-Session"),
    session_id: str | None = Query(default=None),
) -> str:
    return normalize_session_id(x_akhada_session or session_id)
