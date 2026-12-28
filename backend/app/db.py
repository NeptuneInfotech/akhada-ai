import json
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Iterator

from app.config import get_settings

SESSION_TABLES = (
    "workout_logs",
    "fitness_plans",
    "wakeup_calls",
    "prism_checks",
    "meal_scans",
    "dictation_journals",
    "weekly_cards",
)


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def init_db(db_path: str | None = None) -> None:
    path = Path(db_path or get_settings().database_path)
    path.parent.mkdir(parents=True, exist_ok=True)
    with sqlite3.connect(path) as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS workout_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                session_id TEXT NOT NULL DEFAULT 'demo',
                exercise TEXT NOT NULL,
                sets INTEGER DEFAULT 1,
                reps INTEGER DEFAULT 0,
                weight_kg REAL DEFAULT 0,
                calories_est INTEGER DEFAULT 0,
                transcript TEXT NOT NULL,
                coach_reply TEXT NOT NULL,
                language_code TEXT DEFAULT 'hi-IN',
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS fitness_plans (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                session_id TEXT NOT NULL DEFAULT 'demo',
                filename TEXT NOT NULL,
                language_code TEXT DEFAULT 'hi-IN',
                raw_markdown TEXT NOT NULL,
                parsed_json TEXT NOT NULL,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS wakeup_calls (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                session_id TEXT NOT NULL DEFAULT 'demo',
                user_name TEXT NOT NULL,
                phone_number TEXT NOT NULL,
                scheduled_time TEXT NOT NULL,
                goal TEXT NOT NULL,
                language_code TEXT DEFAULT 'hi-IN',
                status TEXT NOT NULL,
                dispatch_mode TEXT NOT NULL,
                script_text TEXT NOT NULL,
                external_call_id TEXT,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS prism_checks (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                session_id TEXT NOT NULL DEFAULT 'demo',
                dilemma TEXT NOT NULL,
                context TEXT DEFAULT '',
                verdict TEXT NOT NULL,
                skip_probability REAL NOT NULL,
                discipline_score TEXT NOT NULL,
                probabilities_json TEXT NOT NULL,
                coach_roast TEXT NOT NULL,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS meal_scans (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                session_id TEXT NOT NULL DEFAULT 'demo',
                dish_name TEXT NOT NULL,
                calories_est INTEGER DEFAULT 0,
                protein_g REAL DEFAULT 0,
                carbs_g REAL DEFAULT 0,
                fat_g REAL DEFAULT 0,
                sugar_g REAL DEFAULT 0,
                health_verdict TEXT NOT NULL,
                hidden_flags_json TEXT NOT NULL,
                indian_swap TEXT NOT NULL,
                coach_note TEXT NOT NULL,
                language_code TEXT DEFAULT 'hi-IN',
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS dictation_journals (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                session_id TEXT NOT NULL DEFAULT 'demo',
                transcript TEXT NOT NULL,
                recovery_score INTEGER DEFAULT 8,
                muscle_focus TEXT NOT NULL,
                coach_takeaway TEXT NOT NULL,
                language_code TEXT DEFAULT 'hi-IN',
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS weekly_cards (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                session_id TEXT NOT NULL UNIQUE,
                member_name TEXT NOT NULL DEFAULT 'Akhada Athlete',
                goal TEXT NOT NULL DEFAULT 'Strength & Clean Muscle Gain',
                schedule_json TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT NOT NULL UNIQUE,
                display_name TEXT NOT NULL,
                role TEXT NOT NULL DEFAULT 'member',
                password_hash TEXT NOT NULL,
                created_at TEXT NOT NULL
            );
            """
        )
        # Idempotent migration for pre-existing production SQLite DBs
        for table in SESSION_TABLES:
            cols = {r[1] for r in conn.execute(f"PRAGMA table_info({table})").fetchall()}
            if "session_id" not in cols:
                conn.execute(
                    f"ALTER TABLE {table} ADD COLUMN session_id TEXT NOT NULL DEFAULT 'demo'"
                )
            conn.execute(
                f"CREATE INDEX IF NOT EXISTS idx_{table}_session ON {table}(session_id, id DESC)"
            )
        conn.commit()


@contextmanager
def get_conn(db_path: str | None = None) -> Iterator[sqlite3.Connection]:
    path = db_path or get_settings().database_path
    conn = sqlite3.connect(path)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def create_user(
    *,
    username: str,
    display_name: str,
    role: str,
    password_hash: str,
    db_path: str | None = None,
) -> dict[str, Any]:
    created_at = _now_iso()
    with get_conn(db_path) as conn:
        cur = conn.execute(
            """
            INSERT INTO users (username, display_name, role, password_hash, created_at)
            VALUES (?, ?, ?, ?, ?)
            """,
            (username, display_name, role, password_hash, created_at),
        )
        row = conn.execute("SELECT * FROM users WHERE id = ?", (cur.lastrowid,)).fetchone()
        return dict(row)


def get_user_by_username(username: str, db_path: str | None = None) -> dict[str, Any] | None:
    with get_conn(db_path) as conn:
        row = conn.execute(
            "SELECT * FROM users WHERE LOWER(username) = LOWER(?)",
            (username.strip(),),
        ).fetchone()
        return dict(row) if row else None


def get_user_by_id(user_id: int, db_path: str | None = None) -> dict[str, Any] | None:
    with get_conn(db_path) as conn:
        row = conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
        return dict(row) if row else None


def clear_session_data(session_id: str, db_path: str | None = None) -> int:
    """Clear isolated user workspace data without touching shared demo data."""
    if not session_id or session_id == "demo":
        return 0
    deleted = 0
    with get_conn(db_path) as conn:
        for table in SESSION_TABLES:
            cur = conn.execute(f"DELETE FROM {table} WHERE session_id = ?", (session_id,))
            deleted += cur.rowcount or 0
    return deleted


def insert_workout_log(
    *,
    exercise: str,
    sets: int,
    reps: int,
    weight_kg: float,
    calories_est: int,
    transcript: str,
    coach_reply: str,
    language_code: str,
    session_id: str = "demo",
    db_path: str | None = None,
) -> dict[str, Any]:
    created_at = _now_iso()
    with get_conn(db_path) as conn:
        cur = conn.execute(
            """
            INSERT INTO workout_logs
            (session_id, exercise, sets, reps, weight_kg, calories_est, transcript, coach_reply, language_code, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (session_id, exercise, sets, reps, weight_kg, calories_est, transcript, coach_reply, language_code, created_at),
        )
        row_id = cur.lastrowid
        row = conn.execute("SELECT * FROM workout_logs WHERE id = ?", (row_id,)).fetchone()
        return dict(row)


def list_workout_logs(
    limit: int = 25,
    session_id: str = "demo",
    db_path: str | None = None,
) -> list[dict[str, Any]]:
    with get_conn(db_path) as conn:
        rows = conn.execute(
            "SELECT * FROM workout_logs WHERE session_id = ? ORDER BY id DESC LIMIT ?",
            (session_id, limit),
        ).fetchall()
        return [dict(r) for r in rows]


def insert_fitness_plan(
    *,
    filename: str,
    language_code: str,
    raw_markdown: str,
    parsed: dict[str, Any],
    session_id: str = "demo",
    db_path: str | None = None,
) -> dict[str, Any]:
    created_at = _now_iso()
    with get_conn(db_path) as conn:
        cur = conn.execute(
            """
            INSERT INTO fitness_plans (session_id, filename, language_code, raw_markdown, parsed_json, created_at)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (session_id, filename, language_code, raw_markdown, json.dumps(parsed), created_at),
        )
        row = conn.execute("SELECT * FROM fitness_plans WHERE id = ?", (cur.lastrowid,)).fetchone()
        item = dict(row)
        item["parsed"] = json.loads(item.pop("parsed_json"))
        return item


def list_fitness_plans(
    limit: int = 10,
    session_id: str = "demo",
    db_path: str | None = None,
) -> list[dict[str, Any]]:
    with get_conn(db_path) as conn:
        rows = conn.execute(
            "SELECT * FROM fitness_plans WHERE session_id = ? ORDER BY id DESC LIMIT ?",
            (session_id, limit),
        ).fetchall()
        items = []
        for r in rows:
            item = dict(r)
            item["parsed"] = json.loads(item.pop("parsed_json"))
            items.append(item)
        return items


def insert_wakeup_call(
    *,
    user_name: str,
    phone_number: str,
    scheduled_time: str,
    goal: str,
    language_code: str,
    status: str,
    dispatch_mode: str,
    script_text: str,
    external_call_id: str | None = None,
    session_id: str = "demo",
    db_path: str | None = None,
) -> dict[str, Any]:
    created_at = _now_iso()
    with get_conn(db_path) as conn:
        cur = conn.execute(
            """
            INSERT INTO wakeup_calls
            (session_id, user_name, phone_number, scheduled_time, goal, language_code, status, dispatch_mode, script_text, external_call_id, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (session_id, user_name, phone_number, scheduled_time, goal, language_code, status, dispatch_mode, script_text, external_call_id, created_at),
        )
        row = conn.execute("SELECT * FROM wakeup_calls WHERE id = ?", (cur.lastrowid,)).fetchone()
        return dict(row)


def list_wakeup_calls(
    limit: int = 15,
    session_id: str = "demo",
    db_path: str | None = None,
) -> list[dict[str, Any]]:
    with get_conn(db_path) as conn:
        rows = conn.execute(
            "SELECT * FROM wakeup_calls WHERE session_id = ? ORDER BY id DESC LIMIT ?",
            (session_id, limit),
        ).fetchall()
        return [dict(r) for r in rows]


def count_spokiva_calls_today(db_path: str | None = None) -> int:
    today_prefix = datetime.now(timezone.utc).date().isoformat()
    with get_conn(db_path) as conn:
        row = conn.execute(
            """
            SELECT COUNT(*) AS cnt FROM wakeup_calls
            WHERE dispatch_mode = 'spokiva_telephony'
              AND created_at LIKE ?
            """,
            (f"{today_prefix}%",),
        ).fetchone()
        return int(row["cnt"] if row else 0)


def update_wakeup_call_status(
    call_id: int,
    *,
    status: str,
    external_call_id: str | None = None,
    db_path: str | None = None,
) -> dict[str, Any] | None:
    with get_conn(db_path) as conn:
        if external_call_id is not None:
            conn.execute(
                "UPDATE wakeup_calls SET status = ?, external_call_id = ? WHERE id = ?",
                (status, external_call_id, call_id),
            )
        else:
            conn.execute("UPDATE wakeup_calls SET status = ? WHERE id = ?", (status, call_id))
        row = conn.execute("SELECT * FROM wakeup_calls WHERE id = ?", (call_id,)).fetchone()
        return dict(row) if row else None


def get_wakeup_call_by_external_id(
    external_call_id: str,
    db_path: str | None = None,
) -> dict[str, Any] | None:
    with get_conn(db_path) as conn:
        row = conn.execute(
            "SELECT * FROM wakeup_calls WHERE external_call_id = ? ORDER BY id DESC LIMIT 1",
            (external_call_id,),
        ).fetchone()
        return dict(row) if row else None


def insert_prism_check(
    *,
    dilemma: str,
    context: str,
    verdict: str,
    skip_probability: float,
    discipline_score: str,
    probabilities: dict[str, Any],
    coach_roast: str,
    session_id: str = "demo",
    db_path: str | None = None,
) -> dict[str, Any]:
    created_at = _now_iso()
    with get_conn(db_path) as conn:
        cur = conn.execute(
            """
            INSERT INTO prism_checks
            (session_id, dilemma, context, verdict, skip_probability, discipline_score, probabilities_json, coach_roast, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (session_id, dilemma, context, verdict, skip_probability, discipline_score, json.dumps(probabilities), coach_roast, created_at),
        )
        row = conn.execute("SELECT * FROM prism_checks WHERE id = ?", (cur.lastrowid,)).fetchone()
        item = dict(row)
        item["probabilities"] = json.loads(item.pop("probabilities_json"))
        return item


def list_prism_checks(
    limit: int = 15,
    session_id: str = "demo",
    db_path: str | None = None,
) -> list[dict[str, Any]]:
    with get_conn(db_path) as conn:
        rows = conn.execute(
            "SELECT * FROM prism_checks WHERE session_id = ? ORDER BY id DESC LIMIT ?",
            (session_id, limit),
        ).fetchall()
        items = []
        for r in rows:
            item = dict(r)
            item["probabilities"] = json.loads(item.pop("probabilities_json"))
            items.append(item)
        return items


def insert_meal_scan(
    *,
    dish_name: str,
    calories_est: int,
    protein_g: float,
    carbs_g: float,
    fat_g: float,
    sugar_g: float,
    health_verdict: str,
    hidden_flags: list[str],
    indian_swap: str,
    coach_note: str,
    language_code: str,
    session_id: str = "demo",
    db_path: str | None = None,
) -> dict[str, Any]:
    created_at = _now_iso()
    with get_conn(db_path) as conn:
        cur = conn.execute(
            """
            INSERT INTO meal_scans
            (session_id, dish_name, calories_est, protein_g, carbs_g, fat_g, sugar_g, health_verdict, hidden_flags_json, indian_swap, coach_note, language_code, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                session_id,
                dish_name,
                calories_est,
                protein_g,
                carbs_g,
                fat_g,
                sugar_g,
                health_verdict,
                json.dumps(hidden_flags),
                indian_swap,
                coach_note,
                language_code,
                created_at,
            ),
        )
        row = conn.execute("SELECT * FROM meal_scans WHERE id = ?", (cur.lastrowid,)).fetchone()
        item = dict(row)
        item["hidden_flags"] = json.loads(item.pop("hidden_flags_json"))
        return item


def list_meal_scans(
    limit: int = 10,
    session_id: str = "demo",
    db_path: str | None = None,
) -> list[dict[str, Any]]:
    with get_conn(db_path) as conn:
        rows = conn.execute(
            "SELECT * FROM meal_scans WHERE session_id = ? ORDER BY id DESC LIMIT ?",
            (session_id, limit),
        ).fetchall()
        items = []
        for r in rows:
            item = dict(r)
            item["hidden_flags"] = json.loads(item.pop("hidden_flags_json"))
            items.append(item)
        return items


def insert_dictation_journal(
    *,
    transcript: str,
    recovery_score: int,
    muscle_focus: str,
    coach_takeaway: str,
    language_code: str,
    session_id: str = "demo",
    db_path: str | None = None,
) -> dict[str, Any]:
    created_at = _now_iso()
    with get_conn(db_path) as conn:
        cur = conn.execute(
            """
            INSERT INTO dictation_journals
            (session_id, transcript, recovery_score, muscle_focus, coach_takeaway, language_code, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (session_id, transcript, recovery_score, muscle_focus, coach_takeaway, language_code, created_at),
        )
        row = conn.execute("SELECT * FROM dictation_journals WHERE id = ?", (cur.lastrowid,)).fetchone()
        return dict(row)


def list_dictation_journals(
    limit: int = 10,
    session_id: str = "demo",
    db_path: str | None = None,
) -> list[dict[str, Any]]:
    with get_conn(db_path) as conn:
        rows = conn.execute(
            "SELECT * FROM dictation_journals WHERE session_id = ? ORDER BY id DESC LIMIT ?",
            (session_id, limit),
        ).fetchall()
        return [dict(r) for r in rows]


def compute_progressive_overload(
    exercise: str,
    session_id: str = "demo",
    db_path: str | None = None,
) -> dict[str, Any] | None:
    """Compute next overload target when the same weighted exercise has been logged recently."""
    clean = exercise.strip()
    if not clean or clean.lower() in {"gym session", "general check-in", "meal"}:
        return None
    with get_conn(db_path) as conn:
        rows = conn.execute(
            """
            SELECT sets, reps, weight_kg FROM workout_logs
            WHERE session_id = ? AND LOWER(exercise) = LOWER(?) AND weight_kg > 0
            ORDER BY id DESC LIMIT 3
            """,
            (session_id, clean),
        ).fetchall()
    if not rows:
        return None
    latest = dict(rows[0])
    w = float(latest["weight_kg"] or 0)
    r = int(latest["reps"] or 0)
    if len(rows) >= 2 and float(rows[1]["weight_kg"] or 0) >= w and int(rows[1]["reps"] or 0) >= 8:
        next_w = round(w + 2.5, 1)
        return {
            "exercise": clean,
            "current": f"{w:g}kg x {r}",
            "next_target": f"{next_w:g}kg x {max(6, r - 2)} reps (+2.5kg PR)",
        }
    return {
        "exercise": clean,
        "current": f"{w:g}kg x {r}",
        "next_target": f"{w:g}kg x {r + 2} reps (+2 reps)",
    }


DEFAULT_WEEKLY_SCHEDULE: list[dict[str, Any]] = [
    {
        "day": "Monday",
        "focus": "Chest & Triceps",
        "exercises": "Flat Barbell Bench 4x10 · Incline DB Press 3x12 · Cable Fly 3x15 · Tricep Pushdown 3x12",
        "is_rest": False,
    },
    {
        "day": "Tuesday",
        "focus": "Back & Biceps",
        "exercises": "Lat Pulldown 4x10 · Barbell Row 3x10 · Seated Cable Row 3x12 · Barbell Curl 3x12",
        "is_rest": False,
    },
    {
        "day": "Wednesday",
        "focus": "Shoulders & Core",
        "exercises": "Overhead DB Press 4x10 · Lateral Raises 3x15 · Face Pulls 3x15 · Plank 3x60s",
        "is_rest": False,
    },
    {
        "day": "Thursday",
        "focus": "Legs & Lower Power",
        "exercises": "Barbell Squats 4x8 · Leg Press 3x12 · Romanian Deadlift 3x10 · Calf Raises 4x15",
        "is_rest": False,
    },
    {
        "day": "Friday",
        "focus": "Arms & Upper Pump",
        "exercises": "Incline DB Curl 4x12 · Hammer Curl 3x12 · Skull Crushers 3x12 · Pull-ups 3xMax",
        "is_rest": False,
    },
    {
        "day": "Saturday",
        "focus": "HIIT, Cardio & Conditioning",
        "exercises": "Treadmill Intervals 20 min · Kettlebell Swings 3x15 · Farmer Walk · Full Stretching",
        "is_rest": False,
    },
    {
        "day": "Sunday",
        "focus": "Rest & Active Recovery",
        "exercises": "Full muscle recovery · 8h sleep · Light walk & hydration · High-protein meal prep",
        "is_rest": True,
    },
]


def _default_member_name(session_id: str, db_path: str | None = None) -> str:
    if session_id == "demo":
        return "Jayesh (Sample Member)"
    if session_id.startswith("user_"):
        try:
            uid = int(session_id.split("_", 1)[1])
            u = get_user_by_id(uid, db_path=db_path)
            if u and u.get("display_name"):
                return str(u["display_name"])
        except (ValueError, IndexError):
            pass
    return "Akhada Member"


def get_weekly_card(
    session_id: str = "demo",
    db_path: str | None = None,
) -> dict[str, Any]:
    with get_conn(db_path) as conn:
        row = conn.execute(
            "SELECT * FROM weekly_cards WHERE session_id = ?",
            (session_id,),
        ).fetchone()
        if row:
            item = dict(row)
            item["schedule"] = json.loads(item.pop("schedule_json"))
            item["is_default"] = False
            return item

    return {
        "session_id": session_id,
        "member_name": _default_member_name(session_id, db_path=db_path),
        "goal": "Strength & Clean Muscle Gain",
        "schedule": DEFAULT_WEEKLY_SCHEDULE,
        "updated_at": _now_iso(),
        "is_default": True,
    }


def upsert_weekly_card(
    *,
    session_id: str,
    member_name: str,
    goal: str,
    schedule: list[dict[str, Any]],
    db_path: str | None = None,
) -> dict[str, Any]:
    updated_at = _now_iso()
    clean_schedule = []
    for idx, day_row in enumerate(schedule[:7]):
        default_day = DEFAULT_WEEKLY_SCHEDULE[idx]["day"] if idx < 7 else f"Day {idx + 1}"
        clean_schedule.append(
            {
                "day": str(day_row.get("day") or default_day).strip(),
                "focus": str(day_row.get("focus") or "Workout").strip(),
                "exercises": str(day_row.get("exercises") or "").strip(),
                "is_rest": bool(day_row.get("is_rest", False)),
            }
        )

    with get_conn(db_path) as conn:
        conn.execute(
            """
            INSERT INTO weekly_cards (session_id, member_name, goal, schedule_json, updated_at)
            VALUES (?, ?, ?, ?, ?)
            ON CONFLICT(session_id) DO UPDATE SET
                member_name = excluded.member_name,
                goal = excluded.goal,
                schedule_json = excluded.schedule_json,
                updated_at = excluded.updated_at
            """,
            (
                session_id,
                member_name.strip() or "Akhada Member",
                goal.strip() or "Strength & Consistency",
                json.dumps(clean_schedule),
                updated_at,
            ),
        )
        row = conn.execute(
            "SELECT * FROM weekly_cards WHERE session_id = ?",
            (session_id,),
        ).fetchone()
        item = dict(row)
        item["schedule"] = json.loads(item.pop("schedule_json"))
        item["is_default"] = False
        return item

