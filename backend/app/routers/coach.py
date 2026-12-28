from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from pydantic import BaseModel

from app.db import (
    compute_progressive_overload,
    insert_dictation_journal,
    insert_meal_scan,
    insert_workout_log,
    list_dictation_journals,
    list_fitness_plans,
    list_workout_logs,
)
from app.rate_limit import enforce_rate_limit
from app.services.sarvam_client import SarvamService
from app.session import get_session_id

router = APIRouter(prefix="/api/coach", tags=["Voice Coach"])


def get_sarvam() -> SarvamService:
    return SarvamService()


class TextTurnRequest(BaseModel):
    text: str
    language_code: str = "hi-IN"
    include_audio: bool = True


class TranslateRequest(BaseModel):
    text: str
    target_language_code: str = "hi-IN"


def _active_plan_summary(session_id: str = "demo") -> str:
    plans = list_fitness_plans(limit=1, session_id=session_id)
    if not plans:
        return ""
    parsed = plans[0].get("parsed", {})
    summary = parsed.get("summary") or ""
    exercises = parsed.get("exercises") or []
    ex_str = ", ".join(f"{e.get('name')} ({e.get('sets')}x{e.get('reps')})" for e in exercises[:6])
    return f"{parsed.get('title', 'Plan')}: {summary} | Exercises: {ex_str}".strip()


def _persist_turn_and_tts(
    *,
    sarvam: SarvamService,
    transcript: str,
    turn: dict,
    language_code: str,
    include_audio: bool,
    session_id: str = "demo",
) -> dict:
    saved_log = None
    saved_meal = None
    next_target = None
    if turn.get("is_workout_log"):
        saved_log = insert_workout_log(
            exercise=turn["exercise"],
            sets=turn["sets"],
            reps=turn["reps"],
            weight_kg=turn["weight_kg"],
            calories_est=turn["calories_est"],
            transcript=transcript,
            coach_reply=turn["coach_reply"],
            language_code=language_code,
            session_id=session_id,
        )
        next_target = compute_progressive_overload(turn["exercise"], session_id=session_id)

    if turn.get("is_meal_log") and (
        int(turn.get("meal_calories_est") or 0) > 0
        or float(turn.get("protein_g") or 0) > 0
        or turn.get("dish_name")
    ):
        protein_g = float(turn.get("protein_g") or 0)
        saved_meal = insert_meal_scan(
            dish_name=str(turn.get("dish_name") or transcript[:60]).strip(),
            calories_est=int(turn.get("meal_calories_est") or 0),
            protein_g=protein_g,
            carbs_g=float(turn.get("carbs_g") or 0),
            fat_g=float(turn.get("fat_g") or 0),
            sugar_g=0.0,
            health_verdict="CLEAN_FUEL" if protein_g >= 12 else "BALANCED",
            hidden_flags=[],
            indian_swap="",
            coach_note=turn["coach_reply"],
            language_code=language_code,
            session_id=session_id,
        )

    audio_payload = {}
    if include_audio:
        tts = sarvam.synthesize_speech(turn["coach_reply"], language_code=language_code)
        audio_payload = {
            "audio_base64": tts["audio_base64"],
            "audio_content_type": tts["content_type"],
            "speaker": tts["speaker"],
            "tts_model": tts["model"],
        }

    return {
        "saved_log": saved_log,
        "saved_meal": saved_meal,
        "next_target": next_target,
        **audio_payload,
    }


@router.get("/logs")
def get_logs(limit: int = 25, session_id: str = Depends(get_session_id)):
    logs = list_workout_logs(limit=limit, session_id=session_id)
    total_sets = sum(int(x.get("sets") or 0) for x in logs)
    total_calories = sum(int(x.get("calories_est") or 0) for x in logs)
    return {
        "logs": logs,
        "summary": {
            "total_entries": len(logs),
            "total_sets": total_sets,
            "total_calories_est": total_calories,
        },
    }


@router.get("/journals")
def get_dictation_journals(limit: int = 10, session_id: str = Depends(get_session_id)):
    return {"journals": list_dictation_journals(limit=limit, session_id=session_id)}


@router.post("/text-turn", dependencies=[Depends(enforce_rate_limit)])
def coach_text_turn(
    req: TextTurnRequest,
    session_id: str = Depends(get_session_id),
    sarvam: SarvamService = Depends(get_sarvam),
):
    clean_text = req.text.strip()
    if len(clean_text) < 2:
        raise HTTPException(status_code=400, detail="Please enter at least 2 characters for your set or meal.")
    if len(clean_text) > 500:
        raise HTTPException(status_code=400, detail="Message must be 500 characters or fewer.")

    recent = list_workout_logs(limit=5, session_id=session_id)
    turn = sarvam.run_coach_turn(
        user_text=clean_text,
        language_code=req.language_code,
        active_plan_summary=_active_plan_summary(session_id=session_id),
        recent_logs=recent,
    )
    extra = _persist_turn_and_tts(
        sarvam=sarvam,
        transcript=clean_text,
        turn=turn,
        language_code=req.language_code,
        include_audio=req.include_audio,
        session_id=session_id,
    )
    return {"transcript": clean_text, "turn": turn, **extra}


@router.post("/voice-turn", dependencies=[Depends(enforce_rate_limit)])
async def coach_voice_turn(
    audio: UploadFile = File(...),
    language_code: str = Form("hi-IN"),
    stt_mode: str = Form("codemix"),
    session_id: str = Depends(get_session_id),
    sarvam: SarvamService = Depends(get_sarvam),
):
    audio_bytes = await audio.read()
    if not audio_bytes:
        raise HTTPException(status_code=400, detail="Empty audio upload.")

    stt = sarvam.transcribe_gym_audio(
        audio_bytes=audio_bytes,
        filename=audio.filename or "voice.webm",
        language_code=language_code if language_code != "auto" else "unknown",
        mode=stt_mode,
    )
    transcript = stt["transcript"].strip()
    if not transcript:
        raise HTTPException(status_code=422, detail="Could not hear any speech in the audio clip.")

    recent = list_workout_logs(limit=5, session_id=session_id)
    turn = sarvam.run_coach_turn(
        user_text=transcript,
        language_code=language_code,
        active_plan_summary=_active_plan_summary(session_id=session_id),
        recent_logs=recent,
    )
    extra = _persist_turn_and_tts(
        sarvam=sarvam,
        transcript=transcript,
        turn=turn,
        language_code=language_code,
        include_audio=True,
        session_id=session_id,
    )
    return {
        "transcript": transcript,
        "stt_model": stt["model"],
        "detected_language": stt["language_code"],
        "turn": turn,
        **extra,
    }


@router.post("/dictate-journal", dependencies=[Depends(enforce_rate_limit)])
async def dictate_recovery_journal(
    audio: UploadFile = File(...),
    language_code: str = Form("hi-IN"),
    session_id: str = Depends(get_session_id),
    sarvam: SarvamService = Depends(get_sarvam),
):
    """Long-form post-workout recovery reflection via Sarvam Dictate."""
    audio_bytes = await audio.read()
    if not audio_bytes or len(audio_bytes) < 400:
        raise HTTPException(status_code=400, detail="Audio recording is empty or too short for Sarvam Dictate.")
    if len(audio_bytes) > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Audio exceeds 10 MB limit.")

    res = sarvam.dictate_workout_journal(
        audio_bytes=audio_bytes,
        filename=audio.filename or "journal.webm",
        language_code=language_code,
    )
    if not res["transcript"]:
        raise HTTPException(status_code=422, detail="Sarvam Dictate could not detect clear speech.")

    saved = insert_dictation_journal(
        transcript=res["transcript"],
        recovery_score=res["recovery_score"],
        muscle_focus=res["muscle_focus"],
        coach_takeaway=res["coach_takeaway"],
        language_code=language_code,
        session_id=session_id,
    )
    tts = sarvam.synthesize_speech(res["coach_takeaway"], language_code=language_code)
    return {
        "journal": saved,
        "models": res["models"],
        "audio_base64": tts["audio_base64"],
        "audio_content_type": tts["content_type"],
        "speaker": tts["speaker"],
    }


@router.post("/translate", dependencies=[Depends(enforce_rate_limit)])
def translate_coach_text(req: TranslateRequest, sarvam: SarvamService = Depends(get_sarvam)):
    if not req.text.strip():
        raise HTTPException(status_code=400, detail="Text cannot be empty.")
    return sarvam.translate_text(req.text.strip(), target_language_code=req.target_language_code)
