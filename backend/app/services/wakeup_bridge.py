import re
from typing import Any
import httpx

from app.config import get_settings


def _looks_like_real_phone(phone_number: str) -> bool:
    digits = re.sub(r"\D", "", phone_number or "")
    # Protect demo/placeholder numbers (like 9876543210 or 0000000000) from accidental PSTN dialing
    if digits in {"9876543210", "919876543210", "1234567890", "911234567890", "0000000000"}:
        return False
    return 10 <= len(digits) <= 15


def dispatch_outbound_wakeup_call(
    *,
    user_name: str,
    phone_number: str,
    script_text: str,
    goal: str = "Workout Session",
    scheduled_time: str = "06:30",
    language_code: str = "hi-IN",
    reference_id: str = "",
    use_pstn: bool = True,
    spokiva_calls_today: int = 0,
) -> dict[str, Any]:
    """
    Dispatch a real PSTN outbound wake-up call via Spokiva Voice AI when requested
    and within daily PSTN protection limits; otherwise return Bulbul browser-call mode.
    """
    settings = get_settings()
    if not use_pstn:
        return {
            "dispatch_mode": "browser_voice_simulation",
            "status": "ready_in_browser",
            "external_call_id": None,
            "note": "Playing Bulbul v4 wake-up voice in browser.",
        }

    if not (settings.spokiva_dispatch_url and settings.spokiva_api_key):
        return {
            "dispatch_mode": "browser_voice_simulation",
            "status": "ready_in_browser",
            "external_call_id": None,
            "note": "Spokiva API key not configured; fell back to browser Bulbul voice.",
        }

    if not _looks_like_real_phone(phone_number):
        return {
            "dispatch_mode": "browser_voice_simulation",
            "status": "ready_in_browser",
            "external_call_id": None,
            "note": "Demo placeholder number detected — enter a real +91 number for live Spokiva PSTN call.",
        }

    if spokiva_calls_today >= settings.spokiva_pstn_daily_max:
        return {
            "dispatch_mode": "browser_voice_simulation",
            "status": "ready_in_browser",
            "external_call_id": None,
            "note": f"Daily Spokiva PSTN demo quota ({settings.spokiva_pstn_daily_max}/day) reached; playing Bulbul browser audio.",
        }

    payload = {
        "reference_id": reference_id,
        "phone_number": phone_number,
        "user_name": user_name,
        "goal": goal,
        "scheduled_time": scheduled_time,
        "language": language_code,
        "opening_script": script_text,
    }
    headers = {
        "Accept": "application/json",
        "Content-Type": "application/json",
        "X-Spokiva-API-Key": settings.spokiva_api_key,
    }
    with httpx.Client(timeout=15.0) as client:
        resp = client.post(settings.spokiva_dispatch_url, json=payload, headers=headers)
        resp.raise_for_status()
        data = resp.json()

    return {
        "dispatch_mode": "spokiva_telephony",
        "status": str(data.get("status") or "queued"),
        "external_call_id": str(data.get("spokiva_call_id") or data.get("call_id") or ""),
        "note": data.get("message") or "Real PSTN wake-up call queued via Spokiva Voice AI.",
    }


def fetch_spokiva_call_status(spokiva_call_id: str) -> dict[str, Any] | None:
    """Poll live call status from Spokiva for a previously dispatched call."""
    settings = get_settings()
    if not (settings.spokiva_status_base_url and settings.spokiva_api_key and spokiva_call_id):
        return None

    url = f"{settings.spokiva_status_base_url.rstrip('/')}/{spokiva_call_id}"
    headers = {
        "Accept": "application/json",
        "X-Spokiva-API-Key": settings.spokiva_api_key,
    }
    with httpx.Client(timeout=12.0) as client:
        resp = client.get(url, headers=headers)
        resp.raise_for_status()
        return resp.json()
