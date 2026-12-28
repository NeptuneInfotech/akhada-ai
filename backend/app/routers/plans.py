from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile

from app.db import insert_fitness_plan, list_fitness_plans
from app.rate_limit import enforce_rate_limit
from app.services.sarvam_client import SarvamService
from app.session import get_session_id

router = APIRouter(prefix="/api/plans", tags=["Document AI Plans"])


def get_sarvam() -> SarvamService:
    return SarvamService()


@router.get("")
def get_plans(limit: int = 10, session_id: str = Depends(get_session_id)):
    return {"plans": list_fitness_plans(limit=limit, session_id=session_id)}


@router.post("/upload", dependencies=[Depends(enforce_rate_limit)])
async def upload_fitness_plan(
    file: UploadFile = File(...),
    language_code: str = Form("hi-IN"),
    session_id: str = Depends(get_session_id),
    sarvam: SarvamService = Depends(get_sarvam),
):
    content = await file.read()
    if not content:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")
    if len(content) > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File size exceeds 10 MB limit.")

    filename = file.filename or "workout_plan.pdf"
    if not filename.lower().endswith((".pdf", ".png", ".jpg", ".jpeg")):
        raise HTTPException(status_code=400, detail="Upload a PDF, PNG, or JPG workout/diet file.")

    result = sarvam.parse_fitness_document(
        file_bytes=content,
        filename=filename,
        language_code=language_code,
    )
    saved = insert_fitness_plan(
        filename=filename,
        language_code=language_code,
        raw_markdown=result["raw_markdown"],
        parsed=result["parsed"],
        session_id=session_id,
    )
    return {
        "plan": saved,
        "job_id": result["job_id"],
        "models": result["models"],
    }
