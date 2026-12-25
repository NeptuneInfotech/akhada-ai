from typing import Any
import httpx

from app.config import get_settings


def dispatch_outbound_wakeup_call(
    *,
    user_name: str,
    phone_number: str,
    script_text: str,
    language_code: str = "hi-IN",
    reference_id: str = "",
) -> dict[str, Any]:
    """
    Dispatch a real PSTN outbound wake-up call if SPOKIVA_DISPATCH_URL and SPOKIVA_API_KEY
    are configured; otherwise return simulated browser-call mode cleanly.
    """
    settings = get_settings()
    if settings.spokiva_dispatch_url and settings.spokiva_api_key:
        payload = {
            "reference_id": reference_id,
            "phone_number": phone_number,
            "user_name": user_name,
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
            "status": "dispatched",
            "external_call_id": str(data.get("call_id") or data.get("spokiva_call_id") or ""),
        }

    return {
        "dispatch_mode": "browser_voice_simulation",
        "status": "ready_in_browser",
        "external_call_id": None,
    }
