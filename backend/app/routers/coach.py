from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from pydantic import BaseModel

from app.db import insert_workout_log, list_fitness_plans, list_workout_logs
from app.rate_limit import enforce_rate_limit
from app.services.sarvam_client import SarvamService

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


def _active_plan_summary() -> str:
    plans = list_fitness_plans(limit=1)
    if not plans:
        return ""
    parsed = plans[0].get("parsed", {})
    summary = parsed.get("summary") or ""
    exercises = parsed.get("exercises") or []
    ex_str = ", ".join(f"{e.get('name')} ({e.get('sets')}x{e.get('reps')})" for e in exercises[:6])
    return f"{parsed.get('title', 'Plan')}: {summary} | Exercises: {ex_str}".strip()


@router.get("/logs")
def get_logs(limit: int = 25):
    logs = list_workout_logs(limit=limit)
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


@router.post("/text-turn", dependencies=[Depends(enforce_rate_limit)])
def coach_text_turn(req: TextTurnRequest, sarvam: SarvamService = Depends(get_sarvam)):
    clean_text = req.text.strip()
    if len(clean_text) < 2:
        raise HTTPException(status_code=400, detail="Please enter at least 2 characters for your set or meal.")
    if len(clean_text) > 500:
        raise HTTPException(status_code=400, detail="Message must be 500 characters or fewer.")

    recent = list_workout_logs(limit=5)
    turn = sarvam.run_coach_turn(
        user_text=req.text.strip(),
        language_code=req.language_code,
        active_plan_summary=_active_plan_summary(),
        recent_logs=recent,
    )

    saved_log = None
    if turn["is_workout_log"]:
        saved_log = insert_workout_log(
            exercise=turn["exercise"],
            sets=turn["sets"],
            reps=turn["reps"],
            weight_kg=turn["weight_kg"],
            calories_est=turn["calories_est"],
            transcript=req.text.strip(),
            coach_reply=turn["coach_reply"],
            language_code=req.language_code,
        )

    audio_payload = {}
    if req.include_audio:
        tts = sarvam.synthesize_speech(turn["coach_reply"], language_code=req.language_code)
        audio_payload = {
            "audio_base64": tts["audio_base64"],
            "audio_content_type": tts["content_type"],
            "speaker": tts["speaker"],
            "tts_model": tts["model"],
        }

    return {
        "transcript": req.text.strip(),
        "turn": turn,
        "saved_log": saved_log,
        **audio_payload,
    }


@router.post("/voice-turn", dependencies=[Depends(enforce_rate_limit)])
async def coach_voice_turn(
    audio: UploadFile = File(...),
    language_code: str = Form("hi-IN"),
    stt_mode: str = Form("codemix"),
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

    recent = list_workout_logs(limit=5)
    turn = sarvam.run_coach_turn(
        user_text=transcript,
        language_code=language_code,
        active_plan_summary=_active_plan_summary(),
        recent_logs=recent,
    )

    saved_log = None
    if turn["is_workout_log"]:
        saved_log = insert_workout_log(
            exercise=turn["exercise"],
            sets=turn["sets"],
            reps=turn["reps"],
            weight_kg=turn["weight_kg"],
            calories_est=turn["calories_est"],
            transcript=transcript,
            coach_reply=turn["coach_reply"],
            language_code=language_code,
        )

    tts = sarvam.synthesize_speech(turn["coach_reply"], language_code=language_code)
    return {
        "transcript": transcript,
        "stt_model": stt["model"],
        "detected_language": stt["language_code"],
        "turn": turn,
        "saved_log": saved_log,
        "audio_base64": tts["audio_base64"],
        "audio_content_type": tts["content_type"],
        "speaker": tts["speaker"],
        "tts_model": tts["model"],
    }


@router.post("/translate", dependencies=[Depends(enforce_rate_limit)])
def translate_coach_text(req: TranslateRequest, sarvam: SarvamService = Depends(get_sarvam)):
    if not req.text.strip():
        raise HTTPException(status_code=400, detail="Text cannot be empty.")
    return sarvam.translate_text(req.text.strip(), target_language_code=req.target_language_code)
