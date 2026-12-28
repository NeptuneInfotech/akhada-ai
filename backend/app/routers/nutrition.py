from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile

from app.db import insert_meal_scan, list_meal_scans
from app.rate_limit import enforce_rate_limit
from app.services.sarvam_client import SarvamService
from app.session import get_session_id

router = APIRouter(prefix="/api/nutrition", tags=["Token Factory Meal Vision"])

ALLOWED_IMAGE_TYPES = {
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
}


def get_sarvam() -> SarvamService:
    return SarvamService()


@router.get("")
def get_meal_scans(limit: int = 10, session_id: str = Depends(get_session_id)):
    return {"scans": list_meal_scans(limit=limit, session_id=session_id)}


@router.post("/scan", dependencies=[Depends(enforce_rate_limit)])
async def scan_meal_plate(
    file: UploadFile = File(...),
    language_code: str = Form("hi-IN"),
    note: str = Form(""),
    include_audio: bool = Form(True),
    session_id: str = Depends(get_session_id),
    sarvam: SarvamService = Depends(get_sarvam),
):
    content = await file.read()
    if not content:
        raise HTTPException(status_code=400, detail="Uploaded meal image is empty.")
    if len(content) > 8 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Image exceeds 8 MB limit.")

    filename = (file.filename or "meal.jpg").lower()
    ext = "." + filename.rsplit(".", 1)[-1] if "." in filename else ""
    if ext not in ALLOWED_IMAGE_TYPES:
        raise HTTPException(status_code=400, detail="Upload a PNG, JPG, or WEBP meal/label photo.")

    mime_type = ALLOWED_IMAGE_TYPES[ext]
    result = sarvam.scan_meal_nutrition(
        image_bytes=content,
        mime_type=mime_type,
        language_code=language_code,
        note=note.strip()[:200],
    )
    saved = insert_meal_scan(
        dish_name=result["dish_name"],
        calories_est=result["calories_est"],
        protein_g=result["protein_g"],
        carbs_g=result["carbs_g"],
        fat_g=result["fat_g"],
        sugar_g=result["sugar_g"],
        health_verdict=result["health_verdict"],
        hidden_flags=result["hidden_flags"],
        indian_swap=result["indian_swap"],
        coach_note=result["coach_note"],
        language_code=language_code,
        session_id=session_id,
    )

    audio_payload = {}
    if include_audio and result["coach_note"]:
        tts = sarvam.synthesize_speech(result["coach_note"], language_code=language_code)
        audio_payload = {
            "audio_base64": tts["audio_base64"],
            "audio_content_type": tts["content_type"],
            "speaker": tts["speaker"],
            "tts_model": tts["model"],
        }

    return {
        "scan": saved,
        "model": result["model"],
        **audio_payload,
    }
