from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from app.db import insert_prism_check, list_prism_checks
from app.rate_limit import enforce_rate_limit
from app.services.sarvam_client import SarvamService
from app.session import get_session_id

router = APIRouter(prefix="/api/judge", tags=["Sarvam Prism Judge"])


def get_sarvam() -> SarvamService:
    return SarvamService()


class JudgeRequest(BaseModel):
    dilemma: str
    context: str = ""
    language_code: str = "hi-IN"
    include_audio: bool = True


@router.get("")
def get_prism_history(limit: int = 15, session_id: str = Depends(get_session_id)):
    return {"checks": list_prism_checks(limit=limit, session_id=session_id)}


@router.post("", dependencies=[Depends(enforce_rate_limit)])
def evaluate_excuse(
    req: JudgeRequest,
    session_id: str = Depends(get_session_id),
    sarvam: SarvamService = Depends(get_sarvam),
):
    dilemma = req.dilemma.strip()
    if len(dilemma) < 4:
        raise HTTPException(status_code=400, detail="Please describe your excuse or dilemma (min 4 characters).")
    if len(dilemma) > 300:
        raise HTTPException(status_code=400, detail="Dilemma must be 300 characters or fewer.")

    result = sarvam.judge_excuse(
        dilemma=dilemma,
        context=req.context.strip(),
        language_code=req.language_code,
    )
    saved = insert_prism_check(
        dilemma=dilemma,
        context=req.context.strip(),
        verdict=result["verdict"],
        skip_probability=result["allow_probability"],
        discipline_score=result["discipline_score"],
        probabilities=result["probabilities"],
        coach_roast=result["coach_roast"],
        session_id=session_id,
    )

    audio_payload = {}
    if req.include_audio and result["coach_roast"]:
        tts = sarvam.synthesize_speech(result["coach_roast"], language_code=req.language_code)
        audio_payload = {
            "audio_base64": tts["audio_base64"],
            "audio_content_type": tts["content_type"],
            "speaker": tts["speaker"],
        }

    return {
        "check": saved,
        "recommended_action": result["recommended_action"],
        "model": result["model"],
        **audio_payload,
    }
