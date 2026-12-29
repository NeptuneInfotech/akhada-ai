import os
import pytest
from fastapi.testclient import TestClient

from app.config import get_settings
from app.db import init_db
from app.main import app
from app.routers import cards, coach, cowork_mcp, judge, nutrition, plans, voices, wakeup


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
            "models": ["sarvam-vision-v1", "sarvam-105b-conversations"],
        }

    def generate_wakeup_script(self, user_name: str, goal: str, language_code: str = "hi-IN"):
        return f"Uth ja {user_name}! Aaj {goal} ka din hai, bed chhod aur gym pahunch!"

    def translate_text(self, text: str, target_language_code: str, source_language_code: str = "auto"):
        model = "sarvam-translate:v1" if target_language_code in {"od-IN", "as-IN"} else "mayura:v1"
        return {"translated_text": f"[{target_language_code}] {text}", "target_language_code": target_language_code, "model": model}

    def scan_meal_nutrition(self, image_bytes: bytes, mime_type: str = "image/jpeg", language_code: str = "hi-IN", note: str = ""):
        return {
            "dish_name": "Paneer Bhurji & 2 Multigrain Roti",
            "calories_est": 540,
            "protein_g": 32.0,
            "carbs_g": 46.0,
            "fat_g": 22.0,
            "sugar_g": 3.0,
            "health_verdict": "CLEAN_FUEL",
            "hidden_flags": [],
            "indian_swap": "Pair with cucumber raita for probiotics.",
            "coach_note": f"[{language_code}] Solid 32g protein fuel! Keep hydration high.",
            "model": "glm5.3-flash (Token Factory)",
        }

    def dictate_workout_journal(self, audio_bytes: bytes, filename: str = "journal.webm", language_code: str = "hi-IN"):
        return {
            "transcript": "Hit 60kg bench smoothly today, slight shoulder tightness, slept 7 hours.",
            "recovery_score": 8,
            "muscle_focus": "Chest & Anterior Delts",
            "coach_takeaway": f"[{language_code}] Good recovery! Do 5 min band pull-aparts tomorrow.",
            "models": ["sarvam-dictate", "sarvam-105b-conversations"],
        }

    def list_cloned_voices(self):
        return [{"voice_id": "vc_demo_1", "name": "Trainer Jayesh", "language": "hi-IN", "gender": "male"}]

    def create_cloned_voice(self, audio_bytes: bytes, filename: str, name: str, language_code: str = "hi-IN", gender: str = "male"):
        return {"voice_id": "vc_new_99", "name": name, "language": language_code, "gender": gender, "model": "sarvam-content-studio-voice-clone"}

    def delete_cloned_voice(self, voice_id: str):
        return None

    def synthesize_cloned_speech(self, text: str, voice_id: str, language_code: str = "hi-IN"):
        return {
            "audio_base64": "Q0xPTkU=",
            "audio_bytes": b"CLONE",
            "content_type": "audio/mpeg",
            "speaker": f"clone:{voice_id[:8]}",
            "model": "content-studio-voice-clone",
        }

    def generate_weekly_gym_card(self, *, member_name: str, goal: str, level: str = "Intermediate", language_code: str = "hi-IN"):
        return [
            {"day": "Monday", "focus": f"{goal} Push", "exercises": "Bench Press 4x10 · Fly 3x12", "is_rest": False},
            {"day": "Tuesday", "focus": "Pull & Back", "exercises": "Lat Pulldown 4x10 · Row 3x10", "is_rest": False},
            {"day": "Wednesday", "focus": "Shoulders", "exercises": "OHP 4x10 · Lateral Raise 3x15", "is_rest": False},
            {"day": "Thursday", "focus": "Legs", "exercises": "Squats 4x8 · Leg Press 3x12", "is_rest": False},
            {"day": "Friday", "focus": "Arms", "exercises": "Barbell Curl 4x12 · Dips 3x12", "is_rest": False},
            {"day": "Saturday", "focus": "HIIT & Core", "exercises": "Sprints 15m · Plank 3x60s", "is_rest": False},
            {"day": "Sunday", "focus": "Rest Day", "exercises": "Active walk & 8h recovery sleep", "is_rest": True},
        ]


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
    app.dependency_overrides[cards.get_sarvam] = lambda: fake
    app.dependency_overrides[coach.get_sarvam] = lambda: fake
    app.dependency_overrides[judge.get_sarvam] = lambda: fake
    app.dependency_overrides[plans.get_sarvam] = lambda: fake
    app.dependency_overrides[wakeup.get_sarvam] = lambda: fake
    app.dependency_overrides[nutrition.get_sarvam] = lambda: fake
    app.dependency_overrides[voices.get_sarvam] = lambda: fake
    app.dependency_overrides[cowork_mcp.get_sarvam] = lambda: fake
    return TestClient(app)


def test_health_and_coach_text_turn(tmp_path):
    client = _client(tmp_path)
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["service"] == "akhada-ai"
    assert len(res.json()["supported_languages"]) == 11
    assert "od-IN" in res.json()["supported_languages"]
    assert len(res.json()["sarvam_products"]) == 11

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


def test_token_factory_meal_vision_and_odia_translation(tmp_path):
    client = _client(tmp_path)

    bad = client.post(
        "/api/nutrition/scan",
        files={"file": ("meal.txt", b"not an image", "text/plain")},
        data={"language_code": "od-IN"},
    )
    assert bad.status_code == 400

    scan = client.post(
        "/api/nutrition/scan",
        files={"file": ("thali.jpg", b"\xff\xd8\xffmockjpeg", "image/jpeg")},
        data={"language_code": "od-IN", "note": "Post-workout dinner"},
    )
    assert scan.status_code == 200
    body = scan.json()
    assert body["scan"]["protein_g"] == 32.0
    assert body["scan"]["health_verdict"] == "CLEAN_FUEL"
    assert body["model"] == "glm5.3-flash (Token Factory)"

    tr = client.post(
        "/api/coach/translate",
        json={"text": "4 sets Bench Press complete", "target_language_code": "od-IN"},
    )
    assert tr.status_code == 200
    assert tr.json()["model"] == "sarvam-translate:v1"


def test_sarvam_dictate_journal_and_progressive_overload(tmp_path):
    client = _client(tmp_path)

    # First and second bench sets unlock +2.5kg progressive overload target
    t1 = client.post("/api/coach/text-turn", json={"text": "Bench press 60kg 10 reps", "language_code": "hi-IN"})
    t2 = client.post("/api/coach/text-turn", json={"text": "Bench press 60kg 10 reps", "language_code": "hi-IN"})
    assert t1.status_code == 200
    assert t2.status_code == 200
    assert "+2.5kg PR" in t2.json()["next_target"]["next_target"]

    bad_audio = client.post(
        "/api/coach/dictate-journal",
        files={"audio": ("tiny.webm", b"abc", "audio/webm")},
        data={"language_code": "hi-IN"},
    )
    assert bad_audio.status_code == 400

    good_audio = client.post(
        "/api/coach/dictate-journal",
        files={"audio": ("journal.webm", b"WEBM" * 200, "audio/webm")},
        data={"language_code": "hi-IN"},
    )
    assert good_audio.status_code == 200
    assert good_audio.json()["journal"]["recovery_score"] == 8
    assert "sarvam-dictate" in good_audio.json()["models"]


def test_content_studio_voice_cloning_and_consent_guard(tmp_path):
    client = _client(tmp_path)

    no_consent = client.post(
        "/api/voices/clone",
        files={"audio": ("coach.wav", b"RIFF" * 300, "audio/wav")},
        data={"name": "Coach Raj", "language_code": "hi-IN", "consent_confirmed": "false"},
    )
    assert no_consent.status_code == 400

    created = client.post(
        "/api/voices/clone",
        files={"audio": ("coach.wav", b"RIFF" * 300, "audio/wav")},
        data={"name": "Coach Raj", "language_code": "hi-IN", "consent_confirmed": "true"},
    )
    assert created.status_code == 200
    assert created.json()["voice"]["voice_id"] == "vc_new_99"

    listed = client.get("/api/voices")
    assert listed.status_code == 200
    assert len(listed.json()["voices"]) == 1

    cloned_wakeup = client.post(
        "/api/wakeup/trigger",
        json={
            "user_name": "Jayesh",
            "phone_number": "+919876543210",
            "scheduled_time": "06:30",
            "goal": "Leg Day",
            "cloned_voice_id": "vc_new_99",
        },
    )
    assert cloned_wakeup.status_code == 200
    assert cloned_wakeup.json()["speaker"].startswith("clone:")

    deleted = client.delete("/api/voices/vc_new_99")
    assert deleted.status_code == 200
    assert deleted.json()["deleted"] is True


def test_cowork_mcp_protocol_and_all_tools(tmp_path):
    client = _client(tmp_path)

    disc = client.get("/mcp")
    assert disc.status_code == 200
    assert disc.json()["protocol"] == "mcp-jsonrpc-2.0"
    assert disc.json()["authentication"] == "none"

    init = client.post("/mcp", json={"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {"protocolVersion": "2024-11-05"}})
    assert init.status_code == 200
    assert init.json()["result"]["serverInfo"]["name"] == "akhada-ai-coach"

    listed = client.post("/mcp", json={"jsonrpc": "2.0", "id": 2, "method": "tools/list"})
    tools = listed.json()["result"]["tools"]
    assert len(tools) == 4

    # Seed data and verify each MCP tool cleanly
    client.post("/api/coach/text-turn", json={"text": "Bench press 60kg 10 reps done", "language_code": "hi-IN"})
    client.post("/api/nutrition/scan", files={"file": ("meal.jpg", b"\xff\xd8\xffmock", "image/jpeg")}, data={"language_code": "hi-IN"})

    for tid, (tname, targs) in enumerate([
        ("get_workout_summary", {"limit": 5}),
        ("get_overload_targets", {"exercise": "Bench Press"}),
        ("get_meal_nutrition_status", {"limit": 5}),
        ("evaluate_fitness_excuse", {"dilemma": "Skip leg day today?", "language_code": "od-IN"}),
    ], start=10):
        call = client.post("/mcp", json={"jsonrpc": "2.0", "id": tid, "method": "tools/call", "params": {"name": tname, "arguments": targs}})
        assert call.status_code == 200
        assert call.json()["result"]["isError"] is False

    unknown = client.post("/mcp", json={"jsonrpc": "2.0", "id": 99, "method": "tools/call", "params": {"name": "missing_tool", "arguments": {}}})
    assert unknown.json()["error"]["code"] == -32601


def test_samvaad_voice_agent_config_and_tool_webhook(tmp_path):
    client = _client(tmp_path)

    cfg = client.get("/api/samvaad/config")
    assert cfg.status_code == 200
    assert len(cfg.json()["supported_languages"]) == 11
    assert "log_workout_set" in cfg.json()["supported_actions"]

    log1 = client.post("/api/samvaad/tool", json={"action": "log_workout_set", "exercise": "Deadlift", "sets": 3, "reps": 8, "weight_kg": 100, "language_code": "hi-IN"})
    assert log1.status_code == 200
    assert log1.json()["ok"] is True
    assert "Deadlift" in log1.json()["spoken_reply"]

    target = client.post("/api/samvaad/tool", json={"action": "get_next_target", "exercise": "Deadlift"})
    assert target.status_code == 200
    assert target.json()["next_target"]["exercise"] == "Deadlift"

    macros = client.post("/api/samvaad/tool", json={"action": "check_plan_macros"})
    assert macros.status_code == 200
    assert "target_protein_g" in macros.json()

    bad = client.post("/api/samvaad/tool", json={"action": "unknown_action"})
    assert bad.status_code == 400


@pytest.mark.parametrize(
    "lang",
    ["hi-IN", "en-IN", "gu-IN", "mr-IN", "ta-IN", "te-IN", "kn-IN", "ml-IN", "bn-IN", "pa-IN", "od-IN"],
)
def test_multilingual_coach_and_prism_eval_matrix(tmp_path, lang):
    client = _client(tmp_path)
    turn = client.post("/api/coach/text-turn", json={"text": "Squats 80kg 8 reps", "language_code": lang})
    assert turn.status_code == 200
    assert turn.json()["saved_log"]["language_code"] == lang

    judge_res = client.post("/api/judge", json={"dilemma": "Rain outside, skip workout?", "language_code": lang})
    assert judge_res.status_code == 200
    assert judge_res.json()["check"]["coach_roast"].startswith(f"[{lang}]")


def test_per_user_session_isolation(tmp_path):
    client = _client(tmp_path)

    # User A logs a workout and runs an excuse check in their isolated session
    t_a = client.post(
        "/api/coach/text-turn",
        headers={"X-Akhada-Session": "athlete_alice_01"},
        json={"text": "Bench press 60kg 10 reps done", "language_code": "hi-IN"},
    )
    assert t_a.status_code == 200

    j_a = client.post(
        "/api/judge",
        headers={"X-Akhada-Session": "athlete_alice_01"},
        json={"dilemma": "2 gulab jamun & samosa today", "language_code": "gu-IN"},
    )
    assert j_a.status_code == 200

    # User B starts with a completely clean personal empty state
    dash_b = client.get("/api/dashboard", headers={"X-Akhada-Session": "athlete_bob_02"})
    assert dash_b.status_code == 200
    assert dash_b.json()["session_id"] == "athlete_bob_02"
    assert dash_b.json()["workout_logs"] == []
    assert dash_b.json()["prism_checks"] == []
    assert dash_b.json()["totals"]["workouts_count"] == 0

    # User A sees their own data
    dash_a = client.get("/api/dashboard", headers={"X-Akhada-Session": "athlete_alice_01"})
    assert dash_a.status_code == 200
    assert len(dash_a.json()["workout_logs"]) == 1
    assert len(dash_a.json()["prism_checks"]) == 1

    # Reset User A personal workspace without affecting demo or other users
    reset_demo = client.post("/api/session/reset", headers={"X-Akhada-Session": "demo"})
    assert reset_demo.status_code == 200
    assert reset_demo.json()["ok"] is False

    reset_a = client.post("/api/session/reset", headers={"X-Akhada-Session": "athlete_alice_01"})
    assert reset_a.status_code == 200
    assert reset_a.json()["ok"] is True
    assert reset_a.json()["deleted"] >= 2

    dash_a_after = client.get("/api/dashboard", headers={"X-Akhada-Session": "athlete_alice_01"})
    assert dash_a_after.json()["workout_logs"] == []
    assert dash_a_after.json()["prism_checks"] == []


def test_multi_member_auth_and_cross_device_isolation(tmp_path):
    client = _client(tmp_path)

    reg1 = client.post(
        "/api/auth/register",
        json={"username": "rahul_gym", "password": "pass1234", "display_name": "Rahul", "role": "member"},
    )
    assert reg1.status_code == 200
    tok1 = reg1.json()["token"]
    assert reg1.json()["user"]["username"] == "rahul_gym"

    reg2 = client.post(
        "/api/auth/register",
        json={"username": "coach_vikram", "password": "pass5678", "display_name": "Coach Vikram", "role": "trainer"},
    )
    assert reg2.status_code == 200
    tok2 = reg2.json()["token"]

    # Duplicate username rejected cleanly
    dup = client.post("/api/auth/register", json={"username": "rahul_gym", "password": "pass1234"})
    assert dup.status_code == 409

    # Wrong password rejected with 401
    bad_login = client.post("/api/auth/login", json={"username": "rahul_gym", "password": "wrong"})
    assert bad_login.status_code == 401

    # Valid login + cross-device isolation
    good_login = client.post("/api/auth/login", json={"username": "rahul_gym", "password": "pass1234"})
    assert good_login.status_code == 200
    tok1_login = good_login.json()["token"]

    # Rahul logs a set from Phone (tok1) and reads from Laptop (tok1_login)
    log_r = client.post(
        "/api/coach/text-turn",
        headers={"Authorization": f"Bearer {tok1}"},
        json={"text": "Bench press 70kg 8 reps", "language_code": "hi-IN"},
    )
    assert log_r.status_code == 200

    dash_r_laptop = client.get("/api/dashboard", headers={"Authorization": f"Bearer {tok1_login}"})
    assert dash_r_laptop.status_code == 200
    assert len(dash_r_laptop.json()["workout_logs"]) == 1

    # Coach Vikram sees zero of Rahul's private logs
    dash_v = client.get("/api/dashboard", headers={"Authorization": f"Bearer {tok2}"})
    assert dash_v.status_code == 200
    assert dash_v.json()["workout_logs"] == []

    me = client.get("/api/auth/me", headers={"Authorization": f"Bearer {tok2}"})
    assert me.status_code == 200
    assert me.json()["user"]["role"] == "trainer"


def test_coach_food_logging_persists_to_meal_scans(tmp_path):
    client = _client(tmp_path)

    class MealFakeSarvam(FakeSarvamService):
        def run_coach_turn(self, user_text: str, language_code: str = "hi-IN", active_plan_summary: str = "", recent_logs=None):
            return {
                "is_workout_log": False,
                "is_meal_log": True,
                "exercise": "Meal Check-in",
                "sets": 0,
                "reps": 0,
                "weight_kg": 0.0,
                "calories_est": 0,
                "dish_name": "2 Boiled Eggs",
                "meal_calories_est": 156,
                "protein_g": 12.6,
                "carbs_g": 1.1,
                "fat_g": 10.6,
                "rest_seconds": 0,
                "coach_reply": "Solid 12.6g protein fuel from 2 eggs!",
                "model": "sarvam-105b-conversations",
            }

    app.dependency_overrides[coach.get_sarvam] = lambda: MealFakeSarvam()
    hdr = {"X-Akhada-Session": "athlete_food_test"}
    resp = client.post(
        "/api/coach/text-turn",
        headers=hdr,
        json={"text": "Ate 2 boiled eggs", "language_code": "en-IN", "include_audio": False},
    )
    assert resp.status_code == 200
    body = resp.json()
    assert body["saved_log"] is None
    assert body["saved_meal"]["dish_name"] == "2 Boiled Eggs"
    assert body["saved_meal"]["calories_est"] == 156
    assert body["saved_meal"]["protein_g"] == 12.6

    dash = client.get("/api/dashboard", headers=hdr)
    assert dash.status_code == 200
    assert len(dash.json()["meal_scans"]) == 1
    assert dash.json()["meal_scans"][0]["calories_est"] == 156


def test_prism_float_score_formatted_cleanly():
    from types import SimpleNamespace
    from app.services.sarvam_client import SarvamService

    svc = SarvamService.__new__(SarvamService)
    svc.client = SimpleNamespace(
        decisions=SimpleNamespace(
            create=lambda **_: SimpleNamespace(
                answers={
                    "is_valid_skip": SimpleNamespace(noul=0.42),
                    "discipline_tier": SimpleNamespace(
                        score=2.4076522439718246,
                        legend={"0": "pure_procrastination", "1": "weak_excuse", "2": "borderline", "3": "smart_recovery", "4": "iron_discipline"},
                    ),
                    "recommended_action": SimpleNamespace(choice="light_session"),
                }
            )
        ),
        chat=SimpleNamespace(
            completions_v2=lambda **_: SimpleNamespace(
                choices=[SimpleNamespace(message=SimpleNamespace(content="Halka warm-up kar lo!"))]
            )
        ),
    )
    out = svc.judge_excuse(dilemma="Tired after work", language_code="hi-IN")
    assert out["discipline_score"] == "Borderline (2.4/4)"


def test_per_member_weekly_workout_card_isolation(tmp_path):
    client = _client(tmp_path)

    reg_a = client.post("/api/auth/register", json={"username": "arjun_fit", "password": "pass1234", "display_name": "Arjun"})
    reg_b = client.post("/api/auth/register", json={"username": "priya_fit", "password": "pass1234", "display_name": "Priya"})
    tok_a = reg_a.json()["token"]
    tok_b = reg_b.json()["token"]

    # Default card carries logged-in member's display name + Mon-Sat + Sun Rest
    card_a_default = client.get("/api/weekly-card", headers={"Authorization": f"Bearer {tok_a}"}).json()["card"]
    assert card_a_default["member_name"] == "Arjun"
    assert len(card_a_default["schedule"]) == 7
    assert card_a_default["schedule"][6]["day"] == "Sunday"
    assert card_a_default["schedule"][6]["is_rest"] is True

    # Member A saves a custom Monday chest plan
    custom_sched = card_a_default["schedule"]
    custom_sched[0]["focus"] = "Heavy Bench & Cardio"
    upd_a = client.put(
        "/api/weekly-card",
        headers={"Authorization": f"Bearer {tok_a}"},
        json={"member_name": "Arjun", "goal": "Bench 100kg", "schedule": custom_sched},
    )
    assert upd_a.status_code == 200
    assert upd_a.json()["card"]["schedule"][0]["focus"] == "Heavy Bench & Cardio"

    # Member B generates AI Fat Loss plan independently
    gen_b = client.post(
        "/api/weekly-card/generate",
        headers={"Authorization": f"Bearer {tok_b}"},
        json={"member_name": "Priya", "goal": "Fat Loss & Toning", "level": "Beginner", "language_code": "hi-IN"},
    )
    assert gen_b.status_code == 200
    assert gen_b.json()["card"]["schedule"][0]["focus"] == "Fat Loss & Toning Push"

    # Member A's card remains completely isolated
    check_a = client.get("/api/weekly-card", headers={"Authorization": f"Bearer {tok_a}"}).json()["card"]
    assert check_a["goal"] == "Bench 100kg"
    assert check_a["schedule"][0]["focus"] == "Heavy Bench & Cardio"


def test_security_headers_and_latency_observability(tmp_path):
    client = _client(tmp_path)
    res = client.get("/health")
    assert res.status_code == 200
    assert res.headers.get("X-Content-Type-Options") == "nosniff"
    assert res.headers.get("X-Frame-Options") == "SAMEORIGIN"
    assert res.headers.get("Referrer-Policy") == "strict-origin-when-cross-origin"
    elapsed = float(res.headers.get("X-Process-Time-Ms", "-1"))
    assert elapsed >= 0.0
