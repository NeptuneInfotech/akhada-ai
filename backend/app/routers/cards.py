from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from app.db import get_weekly_card, upsert_weekly_card
from app.rate_limit import enforce_rate_limit
from app.services.sarvam_client import SarvamService
from app.session import get_session_id

router = APIRouter(prefix="/api/weekly-card", tags=["Member Weekly Workout Card"])


def get_sarvam() -> SarvamService:
    return SarvamService()


class DayScheduleItem(BaseModel):
    day: str
    focus: str
    exercises: str
    is_rest: bool = False


class SaveWeeklyCardRequest(BaseModel):
    member_name: str = "Akhada Member"
    goal: str = "Strength & Clean Muscle Gain"
    schedule: list[DayScheduleItem]


class GenerateWeeklyCardRequest(BaseModel):
    member_name: str = "Akhada Member"
    goal: str = "Muscle Gain & Strength"
    level: str = "Intermediate"
    language_code: str = "hi-IN"


@router.get("")
def read_weekly_card(session_id: str = Depends(get_session_id)):
    return {"card": get_weekly_card(session_id=session_id)}


@router.put("")
def update_weekly_card(
    req: SaveWeeklyCardRequest,
    session_id: str = Depends(get_session_id),
):
    if len(req.schedule) < 1 or len(req.schedule) > 7:
        raise HTTPException(status_code=400, detail="Weekly schedule must include 1 to 7 days.")
    saved = upsert_weekly_card(
        session_id=session_id,
        member_name=req.member_name,
        goal=req.goal,
        schedule=[item.model_dump() for item in req.schedule],
    )
    return {"card": saved}


@router.post("/generate", dependencies=[Depends(enforce_rate_limit)])
def ai_generate_weekly_card(
    req: GenerateWeeklyCardRequest,
    session_id: str = Depends(get_session_id),
    sarvam: SarvamService = Depends(get_sarvam),
):
    goal = req.goal.strip()
    if len(goal) < 3:
        raise HTTPException(status_code=400, detail="Please enter a short fitness goal (e.g. Fat Loss or Muscle Gain).")
    schedule = sarvam.generate_weekly_gym_card(
        member_name=req.member_name.strip() or "Akhada Member",
        goal=goal,
        level=req.level.strip() or "Intermediate",
        language_code=req.language_code,
    )
    saved = upsert_weekly_card(
        session_id=session_id,
        member_name=req.member_name.strip() or "Akhada Member",
        goal=goal,
        schedule=schedule,
    )
    return {"card": saved, "model": "sarvam-105b-conversations"}
