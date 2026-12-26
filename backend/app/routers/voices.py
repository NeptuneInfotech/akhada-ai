from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile

from app.rate_limit import enforce_rate_limit
from app.services.sarvam_client import SarvamService

router = APIRouter(prefix="/api/voices", tags=["Content Studio Voice Cloning"])


def get_sarvam() -> SarvamService:
    return SarvamService()


@router.get("")
def get_cloned_voices(sarvam: SarvamService = Depends(get_sarvam)):
    try:
        voices = sarvam.list_cloned_voices()
    except Exception:
        voices = []
    return {"voices": voices}


@router.post("/clone", dependencies=[Depends(enforce_rate_limit)])
async def clone_trainer_voice(
    audio: UploadFile = File(...),
    name: str = Form(...),
    language_code: str = Form("hi-IN"),
    gender: str = Form("male"),
    consent_confirmed: bool = Form(False),
    sarvam: SarvamService = Depends(get_sarvam),
):
    if not consent_confirmed:
        raise HTTPException(
            status_code=400,
            detail="Explicit speaker consent checkbox is required before cloning a voice.",
        )

    clean_name = name.strip()
    if len(clean_name) < 2 or len(clean_name) > 40:
        raise HTTPException(status_code=400, detail="Voice profile name must be 2–40 characters.")

    audio_bytes = await audio.read()
    if not audio_bytes or len(audio_bytes) < 500:
        raise HTTPException(status_code=400, detail="Upload at least a 5–15 second clear voice sample.")
    if len(audio_bytes) > 5 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Voice sample must be 5 MB or smaller.")

    profile = sarvam.create_cloned_voice(
        audio_bytes=audio_bytes,
        filename=audio.filename or "sample.wav",
        name=clean_name,
        language_code=language_code,
        gender=gender,
    )
    return {"voice": profile}


@router.delete("/{voice_id}")
def remove_cloned_voice(voice_id: str, sarvam: SarvamService = Depends(get_sarvam)):
    sarvam.delete_cloned_voice(voice_id)
    return {"deleted": True, "voice_id": voice_id}
