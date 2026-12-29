from contextlib import asynccontextmanager
import logging
import time
from fastapi import Depends, FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware

from app.config import get_settings
from app.db import (
    clear_session_data,
    count_spokiva_calls_today,
    get_weekly_card,
    init_db,
    list_dictation_journals,
    list_fitness_plans,
    list_meal_scans,
    list_prism_checks,
    list_wakeup_calls,
    list_workout_logs,
)
from app.routers import auth, cards, coach, cowork_mcp, judge, nutrition, plans, samvaad, voices, wakeup
from app.services.sarvam_client import LANGUAGE_SPEAKER_MAP
from app.session import get_session_id

logger = logging.getLogger("akhada_ai")


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db()
    yield


app = FastAPI(
    title="AkhadaAI API",
    description="Voice-First Multilingual Indian AI Gym & Accountability Coach powered by Sarvam AI & Spokiva Voice AI",
    version="0.6.0",
    lifespan=lifespan,
)

settings = get_settings()
app.add_middleware(GZipMiddleware, minimum_size=500)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def add_security_and_latency_headers(request: Request, call_next):
    started = time.perf_counter()
    response = await call_next(request)
    elapsed_ms = round((time.perf_counter() - started) * 1000, 2)
    response.headers["X-Process-Time-Ms"] = str(elapsed_ms)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "SAMEORIGIN"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    logger.info(
        '{"method":"%s","path":"%s","status":%d,"duration_ms":%.2f}',
        request.method,
        request.url.path,
        response.status_code,
        elapsed_ms,
    )
    return response

app.include_router(auth.router)
app.include_router(cards.router)
app.include_router(coach.router)
app.include_router(plans.router)
app.include_router(judge.router)
app.include_router(wakeup.router)
app.include_router(nutrition.router)
app.include_router(voices.router)
app.include_router(cowork_mcp.router)
app.include_router(samvaad.router)


@app.get("/health")
def health():
    s = get_settings()
    spokiva_ready = bool(s.spokiva_dispatch_url and s.spokiva_api_key)
    return {
        "status": "ok",
        "service": "akhada-ai",
        "sarvam_configured": bool(s.sarvam_api_key),
        "spokiva_telephony_configured": spokiva_ready,
        "spokiva_pstn_daily_max": s.spokiva_pstn_daily_max,
        "spokiva_pstn_used_today": count_spokiva_calls_today() if spokiva_ready else 0,
        "supported_languages": list(LANGUAGE_SPEAKER_MAP.keys()),
        "sarvam_products": [
            "Saaras v4 (saaras:v4)",
            "Sarvam 105B (sarvam-105b-conversations)",
            "Token Factory Vision (glm5.3-flash)",
            "Bulbul v4 Flash (bulbul:v4-flash)",
            "Sarvam Dictate (dictate)",
            "Sarvam Prism (sarvam-prism)",
            "Document AI (sarvam-vision-v1)",
            "Mayura & Sarvam Translate (mayura:v1 / sarvam-translate:v1)",
            "Content Studio Voice Cloning (voice_cloning)",
            "Voice Agents (Samvaad webhook + Spokiva Core)",
            "Cowork (MCP Connector /mcp)",
        ],
    }


@app.get("/api/dashboard")
def dashboard_snapshot(session_id: str = Depends(get_session_id)):
    s = get_settings()
    logs = list_workout_logs(limit=20, session_id=session_id)
    spokiva_ready = bool(s.spokiva_dispatch_url and s.spokiva_api_key)
    return {
        "session_id": session_id,
        "workout_logs": logs,
        "plans": list_fitness_plans(limit=5, session_id=session_id),
        "wakeup_calls": list_wakeup_calls(limit=5, session_id=session_id),
        "prism_checks": list_prism_checks(limit=5, session_id=session_id),
        "meal_scans": list_meal_scans(limit=5, session_id=session_id),
        "dictation_journals": list_dictation_journals(limit=5, session_id=session_id),
        "weekly_card": get_weekly_card(session_id=session_id),
        "integrations": {
            "sarvam_configured": bool(s.sarvam_api_key),
            "spokiva_telephony_configured": spokiva_ready,
            "spokiva_pstn_used_today": count_spokiva_calls_today() if spokiva_ready else 0,
            "spokiva_pstn_daily_max": s.spokiva_pstn_daily_max,
        },
        "totals": {
            "total_sets": sum(int(x.get("sets") or 0) for x in logs),
            "total_calories_est": sum(int(x.get("calories_est") or 0) for x in logs),
            "workouts_count": len(logs),
        },
    }


@app.post("/api/session/reset")
def reset_personal_session(session_id: str = Depends(get_session_id)):
    if session_id == "demo":
        return {"ok": False, "session_id": session_id, "deleted": 0, "detail": "Shared demo workspace cannot be cleared."}
    deleted = clear_session_data(session_id=session_id)
    return {"ok": True, "session_id": session_id, "deleted": deleted}
