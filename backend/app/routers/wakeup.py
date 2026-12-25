import uuid
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from app.db import (
    count_spokiva_calls_today,
    get_wakeup_call_by_external_id,
    insert_wakeup_call,
    list_wakeup_calls,
    update_wakeup_call_status,
)
from app.rate_limit import enforce_rate_limit
from app.services.sarvam_client import SarvamService
from app.services.wakeup_bridge import dispatch_outbound_wakeup_call, fetch_spokiva_call_status

router = APIRouter(prefix="/api/wakeup", tags=["Morning Wake-Up Calls"])


def get_sarvam() -> SarvamService:
    return SarvamService()


class WakeupRequest(BaseModel):
    user_name: str = "Dost"
    phone_number: str = "+919876543210"
    scheduled_time: str = "06:30"
    goal: str = "Push Day & 30m Cardio"
    language_code: str = "hi-IN"
    use_pstn: bool = True


@router.get("")
def get_wakeup_calls(limit: int = 15):
    return {"calls": list_wakeup_calls(limit=limit)}


@router.post("/trigger", dependencies=[Depends(enforce_rate_limit)])
def trigger_wakeup_call(req: WakeupRequest, sarvam: SarvamService = Depends(get_sarvam)):
    if not req.user_name.strip():
        raise HTTPException(status_code=400, detail="User name is required.")

    script = sarvam.generate_wakeup_script(
        user_name=req.user_name.strip(),
        goal=req.goal.strip(),
        language_code=req.language_code,
    )
    ref_id = f"akhada_{req.scheduled_time.replace(':', '')}_{uuid.uuid4().hex[:8]}"
    dispatch = dispatch_outbound_wakeup_call(
        user_name=req.user_name.strip(),
        phone_number=req.phone_number.strip(),
        script_text=script,
        goal=req.goal.strip(),
        scheduled_time=req.scheduled_time.strip(),
        language_code=req.language_code,
        reference_id=ref_id,
        use_pstn=req.use_pstn,
        spokiva_calls_today=count_spokiva_calls_today(),
    )
    tts = sarvam.synthesize_speech(script, language_code=req.language_code)
    saved = insert_wakeup_call(
        user_name=req.user_name.strip(),
        phone_number=req.phone_number.strip(),
        scheduled_time=req.scheduled_time.strip(),
        goal=req.goal.strip(),
        language_code=req.language_code,
        status=dispatch["status"],
        dispatch_mode=dispatch["dispatch_mode"],
        script_text=script,
        external_call_id=dispatch["external_call_id"],
    )
    return {
        "call": saved,
        "dispatch_note": dispatch.get("note", ""),
        "audio_base64": tts["audio_base64"],
        "audio_content_type": tts["content_type"],
        "speaker": tts["speaker"],
    }


@router.get("/status/{spokiva_call_id}")
def refresh_spokiva_status(spokiva_call_id: str):
    status_data = fetch_spokiva_call_status(spokiva_call_id)
    if not status_data:
        raise HTTPException(status_code=404, detail="Spokiva call status unavailable.")

    existing = get_wakeup_call_by_external_id(spokiva_call_id)
    if existing and status_data.get("status"):
        update_wakeup_call_status(existing["id"], status=str(status_data["status"]))

    return {"spokiva_status": status_data}
