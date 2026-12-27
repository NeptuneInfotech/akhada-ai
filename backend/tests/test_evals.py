import os
import pytest

from app.config import get_settings
from app.db import compute_progressive_overload, init_db, insert_workout_log
from app.services.sarvam_client import LANGUAGE_SPEAKER_MAP, SarvamService


@pytest.mark.parametrize(
    "raw,expected",
    [
        ('{"calories_est": 420}', {"calories_est": 420}),
        ('```json\n{"protein_g": 32}\n```', {"protein_g": 32}),
        ('Here is your JSON:\n{"verdict": "GO"}\nDone.', {"verdict": "GO"}),
        ("not json at all", {}),
        ("", {}),
    ],
)
def test_safe_json_extraction_variants(raw, expected):
    assert SarvamService._safe_json(raw) == expected


@pytest.mark.parametrize(
    "lang",
    ["hi-IN", "en-IN", "gu-IN", "mr-IN", "ta-IN", "te-IN", "kn-IN", "ml-IN", "bn-IN", "pa-IN", "od-IN"],
)
def test_all_11_languages_have_bulbul_v4_flash_speaker(lang):
    assert lang in LANGUAGE_SPEAKER_MAP
    speaker, model = LANGUAGE_SPEAKER_MAP[lang]
    assert speaker
    assert model == "bulbul:v4-flash"


@pytest.mark.parametrize(
    "filename,expected_mime",
    [
        ("voice.webm", "audio/webm"),
        ("clip.wav", "audio/wav"),
        ("sample.mp3", "audio/mpeg"),
        ("note.m4a", "audio/mp4"),
        ("audio.ogg", "audio/ogg"),
        ("noext", "audio/webm"),
    ],
)
def test_audio_mime_detection(filename, expected_mime):
    assert SarvamService._audio_mime(filename) == expected_mime


def test_progressive_overload_logic(tmp_path):
    db_file = str(tmp_path / "overload.db")
    os.environ["DATABASE_PATH"] = db_file
    get_settings.cache_clear()
    init_db(db_file)

    assert compute_progressive_overload("", db_path=db_file) is None
    assert compute_progressive_overload("General Check-in", db_path=db_file) is None

    # First weighted set -> recommends +2 reps
    insert_workout_log(
        exercise="Barbell Row",
        sets=1,
        reps=8,
        weight_kg=50.0,
        calories_est=45,
        transcript="Barbell row 50kg 8 reps",
        coach_reply="Great row!",
        language_code="hi-IN",
        db_path=db_file,
    )
    first = compute_progressive_overload("Barbell Row", db_path=db_file)
    assert first is not None
    assert "+2 reps" in first["next_target"]

    # Second solid set at >= 8 reps -> triggers +2.5kg PR bump
    insert_workout_log(
        exercise="Barbell Row",
        sets=1,
        reps=10,
        weight_kg=50.0,
        calories_est=50,
        transcript="Barbell row 50kg 10 reps",
        coach_reply="Awesome!",
        language_code="hi-IN",
        db_path=db_file,
    )
    second = compute_progressive_overload("Barbell Row", db_path=db_file)
    assert second is not None
    assert "52.5kg" in second["next_target"]
    assert "+2.5kg PR" in second["next_target"]
