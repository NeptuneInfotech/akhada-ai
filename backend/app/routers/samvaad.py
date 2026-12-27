from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.config import get_settings
from app.db import (
    compute_progressive_overload,
    insert_workout_log,
    list_fitness_plans,
    list_meal_scans,
    list_workout_logs,
)
from app.services.sarvam_client import LANGUAGE_SPEAKER_MAP

router = APIRouter(prefix="/api/samvaad", tags=["Sarvam Voice Agents (Samvaad)"])


class SamvaadToolRequest(BaseModel):
    action: str
    exercise: str = ""
    sets: int = 1
    reps: int = 10
    weight_kg: float = 0.0
    language_code: str = "hi-IN"


@router.get("/config")
def get_samvaad_config():
    """Public capability descriptor for AkhadaAI Voice Agents (Samvaad + Spokiva core)."""
    s = get_settings()
    spokiva_ready = bool(s.spokiva_dispatch_url and s.spokiva_api_key)
    return {
        "agent_name": "AkhadaAI Live Gym Coach",
        "webhook_url": "/api/samvaad/tool",
        "supported_actions": ["log_workout_set", "get_next_target", "check_plan_macros"],
        "supported_languages": list(LANGUAGE_SPEAKER_MAP.keys()),
        "telephony_bridge": {
            "provider": "Spokiva Voice AI (NeptuneInfotech)",
            "live": spokiva_ready,
            "core_models": ["sarvam-105b-conversations", "saaras:v4", "bulbul:v4-flash"],
        },
    }


@router.post("/tool")
def samvaad_tool_webhook(req: SamvaadToolRequest):
    """Low-latency (<50ms local SQLite) tool-calling webhook for Sarvam Voice Agents (Samvaad)."""
    action = req.action.strip()

    if action == "log_workout_set":
        exercise = req.exercise.strip()
        if len(exercise) < 2:
            raise HTTPException(status_code=400, detail="Exercise name is required for log_workout_set.")
        sets = max(1, min(20, int(req.sets)))
        reps = max(1, min(200, int(req.reps)))
        weight = max(0.0, min(500.0, float(req.weight_kg)))
        calories = max(15, sets * reps * 3 + int(weight * 0.5))
        reply = f"Logged {exercise}: {sets}x{reps}" + (f" at {weight:g}kg." if weight > 0 else ".")

        saved = insert_workout_log(
            exercise=exercise,
            sets=sets,
            reps=reps,
            weight_kg=weight,
            calories_est=calories,
            transcript=f"[Samvaad Voice Agent] {exercise} {sets}x{reps} @ {weight:g}kg",
            coach_reply=reply,
            language_code=req.language_code,
        )
        overload = compute_progressive_overload(exercise)
        spoken = reply + (f" Next target: {overload['next_target']}." if overload else " Stay strong!")
        return {
            "ok": True,
            "action": action,
            "spoken_reply": spoken,
            "saved_log": saved,
            "next_target": overload,
        }

    if action == "get_next_target":
        exercise = req.exercise.strip()
        if not exercise:
            logs = list_workout_logs(limit=1)
            exercise = logs[0]["exercise"] if logs else "Bench Press"
        overload = compute_progressive_overload(exercise)
        spoken = (
            f"For {exercise}, your current benchmark is {overload['current']}. Aim for {overload['next_target']}."
            if overload
            else f"No weighted sets logged for {exercise} yet. Start comfortable with clean form."
        )
        return {"ok": True, "action": action, "exercise": exercise, "next_target": overload, "spoken_reply": spoken}

    if action == "check_plan_macros":
        plans = list_fitness_plans(limit=1)
        scans = list_meal_scans(limit=5)
        target_p = plans[0]["parsed"].get("daily_protein_g") if plans else 120
        target_c = plans[0]["parsed"].get("daily_calories") if plans else 2200
        logged_p = round(sum(float(x.get("protein_g") or 0) for x in scans), 1)
        logged_c = sum(int(x.get("calories_est") or 0) for x in scans)
        spoken = f"You have logged {logged_p} grams protein and {logged_c} kcal today out of your {target_p} gram protein target."
        return {
            "ok": True,
            "action": action,
            "logged_protein_g": logged_p,
            "logged_calories": logged_c,
            "target_protein_g": target_p,
            "target_calories": target_c,
            "spoken_reply": spoken,
        }

    raise HTTPException(status_code=400, detail=f"Unsupported Samvaad tool action: {action}")
