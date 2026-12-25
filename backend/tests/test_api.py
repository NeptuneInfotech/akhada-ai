import os
from fastapi.testclient import TestClient

from app.config import get_settings
from app.db import init_db
from app.main import app
from app.routers import coach, judge, plans, wakeup


class FakeSarvamService:
    def transcribe_gym_audio(self, audio_bytes: bytes, filename: str = "voice.webm", language_code: str = "unknown", mode: str = "codemix"):
        return {"transcript": "Bench press 60kg 10 reps done", "language_code": "hi-IN", "model": "saaras:v4"}

    def run_coach_turn(self, user_text: str, language_code: str = "hi-IN", active_plan_summary: str = "", recent_logs=None):
        return {
            "is_workout_log": True,
            "exercise": "Bench Press",
            "sets": 1,
            "reps": 10,
            "weight_kg": 60.0,
            "calories_est": 45,
            "rest_seconds": 60,
            "coach_reply": "Sahi hai bhai! 60 second rest lo aur agla set phod do!",
            "model": "sarvam-105b-conversations",
        }

    def synthesize_speech(self, text: str, language_code: str = "hi-IN", speaker=None):
        return {
            "audio_base64": "UklGRg==",
            "audio_bytes": b"RIFF",
            "content_type": "audio/mpeg",
            "speaker": "ratan_hi_sports",
            "model": "bulbul:v4-flash",
        }

    def judge_excuse(self, dilemma: str, context: str = "", language_code: str = "hi-IN"):
        return {
            "verdict": "NO_EXCUSES_GO",
            "allow_probability": 0.14,
            "discipline_score": "weak_excuse",
            "recommended_action": "go_now",
            "probabilities": {"allow_skip_or_cheat": 0.14},
            "coach_roast": f"[{language_code}] Baarish gym ke andar nahi hoti bhai, chup-chaap shoes pehno!",
            "model": "sarvam-prism",
        }

    def parse_fitness_document(self, file_bytes: bytes, filename: str, language_code: str = "hi-IN"):
        return {
            "job_id": "job_test_1",
            "raw_markdown": "# Push Day\n- Bench Press 3x10",
            "parsed": {
                "title": "Push Day Plan",
                "daily_protein_g": 130,
                "daily_calories": 2200,
                "exercises": [{"name": "Bench Press", "sets": "3", "reps": "10"}],
                "indian_meal_highlights": ["150g Paneer Bhurji", "3 Boiled Eggs"],
                "summary": "Balanced Push Day + high protein Indian diet.",
            },
            "models": ["sarvam-vision-v1", "sarvam-105b"],
        }

    def generate_wakeup_script(self, user_name: str, goal: str, language_code: str = "hi-IN"):
        return f"Uth ja {user_name}! Aaj {goal} ka din hai, bed chhod aur gym pahunch!"

    def translate_text(self, text: str, target_language_code: str, source_language_code: str = "auto"):
        return {"translated_text": f"[{target_language_code}] {text}", "target_language_code": target_language_code, "model": "mayura:v1"}


def _client(tmp_path):
    db_file = str(tmp_path / "test_akhada.db")
    os.environ["DATABASE_PATH"] = db_file
    os.environ["RATE_LIMIT_PER_HOUR"] = "30"
    get_settings.cache_clear()
    from app.rate_limit import limiter
    limiter._ip_hits.clear()
    limiter._daily_count = 0
    init_db(db_file)
    fake = FakeSarvamService()
    app.dependency_overrides[coach.get_sarvam] = lambda: fake
    app.dependency_overrides[judge.get_sarvam] = lambda: fake
    app.dependency_overrides[plans.get_sarvam] = lambda: fake
    app.dependency_overrides[wakeup.get_sarvam] = lambda: fake
    return TestClient(app)


def test_health_and_coach_text_turn(tmp_path):
    client = _client(tmp_path)
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["service"] == "akhada-ai"
    assert len(res.json()["supported_languages"]) == 10

    turn = client.post("/api/coach/text-turn", json={"text": "Bench press 60kg 10 reps done", "language_code": "hi-IN"})
    assert turn.status_code == 200
    data = turn.json()
    assert data["saved_log"]["exercise"] == "Bench Press"
    assert data["saved_log"]["weight_kg"] == 60.0
    assert data["speaker"] == "ratan_hi_sports"


def test_coach_voice_turn_and_logs(tmp_path):
    client = _client(tmp_path)
    res = client.post(
        "/api/coach/voice-turn",
        files={"audio": ("clip.wav", b"RIFF0000", "audio/wav")},
        data={"language_code": "hi-IN", "stt_mode": "codemix"},
    )
    assert res.status_code == 200
    assert res.json()["stt_model"] == "saaras:v4"
    logs = client.get("/api/coach/logs").json()
    assert logs["summary"]["total_entries"] == 1


def test_prism_judge_and_wakeup_and_plan_upload(tmp_path):
    client = _client(tmp_path)
    j = client.post("/api/judge", json={"dilemma": "Can I skip leg day today?"})
    assert j.status_code == 200
    assert j.json()["check"]["verdict"] == "NO_EXCUSES_GO"

    w = client.post("/api/wakeup/trigger", json={"user_name": "Jayesh", "phone_number": "+919876543210", "scheduled_time": "06:30", "goal": "Leg Day"})
    assert w.status_code == 200
    assert w.json()["call"]["dispatch_mode"] == "browser_voice_simulation"

    p = client.post("/api/plans/upload", files={"file": ("plan.pdf", b"%PDF-1.4 mock", "application/pdf")}, data={"language_code": "hi-IN"})
    assert p.status_code == 200
    assert p.json()["plan"]["parsed"]["daily_protein_g"] == 130


def test_credit_guard_rate_limit(tmp_path):
    client = _client(tmp_path)
    os.environ["RATE_LIMIT_PER_HOUR"] = "2"
    get_settings.cache_clear()
    assert client.post("/api/judge", json={"dilemma": "Skip 1?"}).status_code == 200
    assert client.post("/api/judge", json={"dilemma": "Skip 2?"}).status_code == 200
    blocked = client.post("/api/judge", json={"dilemma": "Skip 3?"})
    assert blocked.status_code == 429
    os.environ["RATE_LIMIT_PER_HOUR"] = "30"
    get_settings.cache_clear()


def test_spokiva_dispatch_and_demo_phone_guard(tmp_path, monkeypatch):
    client = _client(tmp_path)
    os.environ["SPOKIVA_DISPATCH_URL"] = "https://api.spokiva.in/api/v1/integrations/akhada/dispatch-call"
    os.environ["SPOKIVA_API_KEY"] = "spk_live_test_123"
    get_settings.cache_clear()

    # Demo placeholder number must safely fall back to browser voice simulation
    demo = client.post(
        "/api/wakeup/trigger",
        json={
            "user_name": "Jayesh",
            "phone_number": "+91 98765-43210",
            "scheduled_time": "06:30",
            "goal": "Leg Day",
            "use_pstn": True,
        },
    )
    assert demo.status_code == 200
    assert demo.json()["call"]["dispatch_mode"] == "browser_voice_simulation"

    class _FakeResp:
        def raise_for_status(self):
            return None

        def json(self):
            return {
                "success": True,
                "status": "queued",
                "spokiva_call_id": "akh_mock_call_99",
                "message": "Queued on Spokiva",
            }

    class _FakeHttpxClient:
        def __init__(self, *args, **kwargs):
            pass

        def __enter__(self):
            return self

        def __exit__(self, exc_type, exc, tb):
            return False

        def post(self, url, json=None, headers=None):
            assert url.endswith("/integrations/akhada/dispatch-call")
            assert headers["X-Spokiva-API-Key"] == "spk_live_test_123"
            return _FakeResp()

    monkeypatch.setattr("app.services.wakeup_bridge.httpx.Client", _FakeHttpxClient)

    live = client.post(
        "/api/wakeup/trigger",
        json={
            "user_name": "Jayesh",
            "phone_number": "+919900112233",
            "scheduled_time": "06:30",
            "goal": "Leg Day",
            "use_pstn": True,
        },
    )
    assert live.status_code == 200
    assert live.json()["call"]["dispatch_mode"] == "spokiva_telephony"
    assert live.json()["call"]["external_call_id"] == "akh_mock_call_99"
    os.environ.pop("SPOKIVA_DISPATCH_URL", None)
    os.environ.pop("SPOKIVA_API_KEY", None)
    get_settings.cache_clear()


def test_input_validation_and_language_forwarding(tmp_path):
    client = _client(tmp_path)

    assert client.post("/api/coach/text-turn", json={"text": "a", "language_code": "gu-IN"}).status_code == 400
    assert client.post("/api/judge", json={"dilemma": "no", "language_code": "ta-IN"}).status_code == 400
    assert (
        client.post(
            "/api/wakeup/trigger",
            json={"user_name": "J", "phone_number": "123", "scheduled_time": "06:30", "goal": "Leg"},
        ).status_code
        == 400
    )

    gu_judge = client.post("/api/judge", json={"dilemma": "Rain outside, skip?", "language_code": "gu-IN"})
    assert gu_judge.status_code == 200
    assert gu_judge.json()["check"]["coach_roast"].startswith("[gu-IN]")


