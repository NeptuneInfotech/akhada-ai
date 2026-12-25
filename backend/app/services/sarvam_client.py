import base64
import io
import json
import time
import zipfile
from typing import Any

import httpx
from sarvamai import SarvamAI

from app.config import get_settings


GYM_KEYTERMS = [
    "bench press",
    "squat",
    "deadlift",
    "shoulder press",
    "bicep curl",
    "pull up",
    "push up",
    "plank",
    "treadmill",
    "cardio",
    "reps",
    "sets",
    "kg",
    "protein",
    "creatine",
    "paneer",
    "leg day",
    "cheat meal",
]

LANGUAGE_SPEAKER_MAP = {
    "hi-IN": ("ratan_hi_sports", "bulbul:v4-flash"),
    "en-IN": ("ashwin_en_sports_energetic", "bulbul:v4-flash"),
    "gu-IN": ("bhavik_gu_conversation", "bulbul:v4-flash"),
    "mr-IN": ("nilesh_mr_conversation", "bulbul:v4-flash"),
    "ta-IN": ("aravind_ta_ads", "bulbul:v4-flash"),
    "te-IN": ("tarun_te_narration", "bulbul:v4-flash"),
    "kn-IN": ("chetan_kn_conversation", "bulbul:v4-flash"),
    "ml-IN": ("shubh", "bulbul:v3"),
    "bn-IN": ("arnab_bn_conversation", "bulbul:v4-flash"),
    "pa-IN": ("anand_pa_conversation", "bulbul:v4-flash"),
}


class SarvamService:
    """Unified wrapper around Sarvam AI APIs used across AkhadaAI."""

    def __init__(self, api_key: str | None = None):
        key = api_key or get_settings().sarvam_api_key
        if not key:
            raise ValueError("SARVAM_API_KEY is not configured. Set it in .env.")
        self.api_key = key
        self.client = SarvamAI(api_subscription_key=key)

    def transcribe_gym_audio(
        self,
        audio_bytes: bytes,
        filename: str = "voice.webm",
        language_code: str = "unknown",
        mode: str = "codemix",
    ) -> dict[str, Any]:
        """Transcribe Hinglish / Indian-language gym speech using Saaras v4."""
        ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else "webm"
        mime_map = {
            "wav": "audio/wav",
            "mp3": "audio/mpeg",
            "ogg": "audio/ogg",
            "m4a": "audio/mp4",
            "mp4": "audio/mp4",
            "flac": "audio/flac",
            "webm": "audio/webm",
        }
        content_type = mime_map.get(ext, "audio/webm")
        response = self.client.speech_to_text.transcribe(
            file=(filename, audio_bytes, content_type),
            model="saaras:v4",
            mode=mode,
            language_code=language_code,
            keyterms=GYM_KEYTERMS,
        )
        return {
            "transcript": getattr(response, "transcript", "") or "",
            "language_code": getattr(response, "language_code", None) or language_code,
            "model": "saaras:v4",
        }

    def _language_style_hint(self, language_code: str) -> str:
        return {
            "hi-IN": "Natural Hinglish (conversational Hindi + English fitness terms in clean Roman script so TTS speaks naturally).",
            "en-IN": "Energetic Indian English with friendly gym-buddy encouragement.",
            "gu-IN": "Natural Gujarati mixed with simple everyday fitness terms (in clean Gujarati script).",
            "mr-IN": "Natural Marathi mixed with simple everyday fitness terms (in clean Marathi Devanagari script).",
            "ta-IN": "Natural conversational Tamil mixed with simple fitness terms (in clean Tamil script).",
            "te-IN": "Natural conversational Telugu mixed with simple fitness terms (in clean Telugu script).",
            "kn-IN": "Natural conversational Kannada mixed with simple fitness terms (in clean Kannada script).",
            "ml-IN": "Natural conversational Malayalam mixed with simple fitness terms (in clean Malayalam script).",
            "bn-IN": "Natural conversational Bengali mixed with simple fitness terms (in clean Bengali script).",
            "pa-IN": "Natural conversational Punjabi mixed with simple fitness terms (in clean Gurmukhi script).",
        }.get(language_code, f"Natural conversational tone suitable for {language_code}.")

    def run_coach_turn(
        self,
        user_text: str,
        language_code: str = "hi-IN",
        active_plan_summary: str = "",
        recent_logs: list[dict[str, Any]] | None = None,
    ) -> dict[str, Any]:
        """Use Sarvam 105B Conversations to parse workout logs & craft energetic coach feedback."""
        history_lines = []
        for item in (recent_logs or [])[:5]:
            history_lines.append(
                f"- {item['exercise']}: {item['sets']}x{item['reps']} @ {item['weight_kg']}kg"
            )
        history_ctx = "\n".join(history_lines) if history_lines else "No workouts logged today yet."
        lang_hint = self._language_style_hint(language_code)

        system_prompt = (
            "You are AkhadaAI Coach — an energetic, no-nonsense yet supportive Indian gym & fitness buddy. "
            "Respond ONLY with valid JSON matching this exact schema:\n"
            "{\n"
            '  "is_workout_log": boolean,\n'
            '  "exercise": string (e.g. "Bench Press", "Squats", "General Check-in"),\n'
            '  "sets": integer,\n'
            '  "reps": integer,\n'
            '  "weight_kg": number,\n'
            '  "calories_est": integer,\n'
            '  "rest_seconds": integer (suggested rest timer, e.g. 60 or 90, 0 if none),\n'
            '  "coach_reply": string (short 1-2 sentence spoken response in ' + lang_hint + ")\n"
            "}\n"
            "Keep coach_reply punchy (under 35 words) so text-to-speech playback feels instant."
        )

        user_prompt = (
            f"Active Workout/Diet Plan:\n{active_plan_summary or 'General strength & consistency goal.'}\n\n"
            f"Recent Sets Today:\n{history_ctx}\n\n"
            f"User just said: {user_text}"
        )

        response = self.client.chat.completions_v2(
            model="sarvam-105b-conversations",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
            temperature=0.4,
            max_tokens=300,
            response_format={"type": "json_object"},
        )
        raw = response.choices[0].message.content or "{}"
        parsed = self._safe_json(raw)
        return {
            "is_workout_log": bool(parsed.get("is_workout_log", True)),
            "exercise": str(parsed.get("exercise") or "Gym Session"),
            "sets": int(parsed.get("sets") or 1),
            "reps": int(parsed.get("reps") or 0),
            "weight_kg": float(parsed.get("weight_kg") or 0),
            "calories_est": int(parsed.get("calories_est") or 0),
            "rest_seconds": int(parsed.get("rest_seconds") or 60),
            "coach_reply": str(
                parsed.get("coach_reply")
                or "Zabardast! Set log ho gaya hai. 60 second rest lo aur next set phod do!"
            ),
            "model": "sarvam-105b-conversations",
        }

    def synthesize_speech(
        self,
        text: str,
        language_code: str = "hi-IN",
        speaker: str | None = None,
    ) -> dict[str, Any]:
        """Generate natural Indian coach audio using Bulbul v4 Flash (with bulbul:v3 for ml-IN)."""
        tts_lang = language_code if language_code in LANGUAGE_SPEAKER_MAP else "hi-IN"
        default_speaker, tts_model = LANGUAGE_SPEAKER_MAP[tts_lang]
        chosen_speaker = speaker or default_speaker

        response = self.client.text_to_speech.convert(
            text=text,
            language_code=tts_lang,
            model=tts_model,
            speaker=chosen_speaker,
            output_audio_codec="mp3",
            enable_preprocessing=True,
        )
        b64_audio = "".join(response.audios or [])
        audio_bytes = base64.b64decode(b64_audio) if b64_audio else b""
        return {
            "audio_base64": b64_audio,
            "audio_bytes": audio_bytes,
            "content_type": "audio/mpeg",
            "speaker": chosen_speaker,
            "model": tts_model,
        }

    def judge_excuse(
        self,
        dilemma: str,
        context: str = "",
        language_code: str = "hi-IN",
    ) -> dict[str, Any]:
        """Evaluate skip-gym / cheat-meal excuses with calibrated probabilities via Sarvam Prism."""
        state_text = (
            f"User Fitness Dilemma: {dilemma}\n"
            f"Extra Context: {context or 'User has a New Year gym consistency resolution.'}"
        )
        prism_resp = self.client.decisions.create(
            model="sarvam-prism",
            state=state_text,
            questions={
                "is_valid_skip": {
                    "type": "noul",
                    "instructions": "Should the user be allowed to skip the gym or take this cheat meal right now?",
                    "criteria": {
                        "true": "Genuine injury, fever/illness, severe fatigue/overtraining, or well-earned planned recovery",
                        "false": "Pure laziness, mild soreness, cravings, weather excuse, or procrastination",
                    },
                },
                "discipline_tier": {
                    "type": "score",
                    "instructions": "Rate the discipline & recovery wisdom of the user's proposed choice.",
                    "criteria": [
                        "pure_procrastination",
                        "weak_excuse",
                        "borderline",
                        "smart_recovery",
                        "iron_discipline",
                    ],
                },
                "recommended_action": {
                    "type": "choice",
                    "instructions": "Pick the best immediate action for the gym coach to prescribe.",
                    "criteria": {
                        "go_now": "Push through and hit at least a 20-minute workout",
                        "light_session": "Go to the gym for light mobility, walking, or stretching",
                        "clean_swap": "Skip junk food and swap with a high-protein home meal",
                        "rest_recover": "Take legitimate rest for illness or injury recovery",
                    },
                },
            },
        )

        answers = prism_resp.answers
        allow_prob = float(getattr(answers["is_valid_skip"], "noul", 0.0) or 0.0)
        tier_obj = answers["discipline_tier"]
        action_obj = answers["recommended_action"]

        verdict = "LEGIT_RECOVERY" if allow_prob >= 0.55 else "NO_EXCUSES_GO"
        action_choice = getattr(action_obj, "choice", "go_now")
        score_idx = str(getattr(tier_obj, "score", "0"))
        legend = getattr(tier_obj, "legend", {}) or {}
        discipline_label = legend.get(score_idx, str(score_idx))

        lang_hint = self._language_style_hint(language_code)
        roast_resp = self.client.chat.completions_v2(
            model="sarvam-105b-conversations",
            messages=[
                {
                    "role": "system",
                    "content": (
                        f"You are AkhadaAI Coach. Give a 1-2 sentence sharp, funny, motivating response in {lang_hint} "
                        "based on the Sarvam Prism verdict. Keep it under 35 words."
                    ),
                },
                {
                    "role": "user",
                    "content": f"Dilemma: {dilemma}. Verdict: {verdict}. Allow probability: {allow_prob:.0%}. Recommended action: {action_choice}.",
                },
            ],
            temperature=0.6,
            max_tokens=120,
        )
        coach_roast = (roast_resp.choices[0].message.content or "").strip()

        return {
            "verdict": verdict,
            "allow_probability": round(allow_prob, 4),
            "discipline_score": discipline_label,
            "recommended_action": action_choice,
            "probabilities": {
                "allow_skip_or_cheat": round(allow_prob, 4),
                "action_probabilities": getattr(action_obj, "probabilities", {}) or {},
                "discipline_probabilities": getattr(tier_obj, "probabilities", {}) or {},
            },
            "coach_roast": coach_roast,
            "model": "sarvam-prism",
        }

    def parse_fitness_document(
        self,
        file_bytes: bytes,
        filename: str,
        language_code: str = "hi-IN",
    ) -> dict[str, Any]:
        """Parse workout/diet PDF or image via Sarvam Document AI (sarvam-vision-v1), then structure with Sarvam 105B."""
        content_type = "application/pdf"
        lower = filename.lower()
        if lower.endswith(".png"):
            content_type = "image/png"
        elif lower.endswith((".jpg", ".jpeg")):
            content_type = "image/jpeg"

        doc_lang = language_code if language_code != "unknown" else "hi-IN"
        job = self.client.doc_ai.parse(
            file=[(filename, file_bytes, content_type)],
            language=doc_lang,
            output_format="md",
            model="sarvam-vision-v1",
        )

        terminal = {"completed", "partially_completed", "failed", "rejected"}
        status_obj = None
        for _ in range(36):
            status_obj = self.client.doc_ai.get_status(job_id=job.job_id)
            if status_obj.status in terminal:
                break
            time.sleep(2.5)

        if not status_obj or status_obj.status not in {"completed", "partially_completed"}:
            raise RuntimeError(f"Document AI job {job.job_id} ended with status: {getattr(status_obj, 'status', 'timeout')}")

        dl = self.client.doc_ai.get_download_url(job_id=job.job_id)
        with httpx.Client(timeout=30.0) as http:
            zip_resp = http.get(dl.url)
            zip_resp.raise_for_status()

        markdown_parts: list[str] = []
        with zipfile.ZipFile(io.BytesIO(zip_resp.content)) as zf:
            for name in sorted(zf.namelist()):
                if name.endswith(".md"):
                    markdown_parts.append(zf.read(name).decode("utf-8", errors="replace"))
        raw_markdown = "\n\n".join(markdown_parts).strip() or "No markdown extracted."

        # Structure extracted markdown into actionable workout days + Indian diet targets via Sarvam 105B
        struct_resp = self.client.chat.completions_v2(
            model="sarvam-105b-conversations",
            messages=[
                {
                    "role": "system",
                    "content": (
                        "Extract a structured gym workout & diet summary from the parsed document markdown. "
                        'Respond ONLY with JSON: {"title": string, "daily_protein_g": number, "daily_calories": number, '
                        '"exercises": [{"name": string, "sets": string, "reps": string}], '
                        '"indian_meal_highlights": [string], "summary": string}.'
                    ),
                },
                {"role": "user", "content": raw_markdown[:8000]},
            ],
            temperature=0.2,
            max_tokens=700,
            response_format={"type": "json_object"},
        )
        parsed_json = self._safe_json(struct_resp.choices[0].message.content or "{}")
        return {
            "job_id": job.job_id,
            "raw_markdown": raw_markdown,
            "parsed": parsed_json,
            "models": ["sarvam-vision-v1", "sarvam-105b-conversations"],
        }

    def translate_text(
        self,
        text: str,
        target_language_code: str,
        source_language_code: str = "auto",
    ) -> dict[str, Any]:
        """Translate workout summaries or meal plans across Indian languages with Mayura."""
        resp = self.client.text.translate(
            input=text,
            source_language_code=source_language_code,
            target_language_code=target_language_code,
            model="mayura:v1",
            mode="modern-colloquial",
        )
        return {
            "translated_text": getattr(resp, "translated_text", text),
            "target_language_code": target_language_code,
            "model": "mayura:v1",
        }

    def generate_wakeup_script(
        self,
        user_name: str,
        goal: str,
        language_code: str = "hi-IN",
    ) -> str:
        """Create a customized energetic Hinglish/regional wake-up accountability call opener."""
        lang_hint = self._language_style_hint(language_code)
        resp = self.client.chat.completions_v2(
            model="sarvam-105b-conversations",
            messages=[
                {
                    "role": "system",
                    "content": (
                        "You are AkhadaAI calling the user on their phone to wake them up for the gym. "
                        f"Write a lively, warm, slightly funny 2-3 sentence spoken opener in {lang_hint} "
                        "that calls them by name, mentions their fitness goal, and asks if they are getting out of bed right now."
                    ),
                },
                {
                    "role": "user",
                    "content": f"User name: {user_name}. Goal: {goal}. Target language: {language_code}.",
                },
            ],
            temperature=0.7,
            max_tokens=150,
        )
        return (resp.choices[0].message.content or "").strip()

    @staticmethod
    def _safe_json(raw: str) -> dict[str, Any]:
        cleaned = raw.strip()
        if cleaned.startswith("```"):
            lines = cleaned.splitlines()
            cleaned = "\n".join(lines[1:-1] if lines[-1].strip() == "```" else lines[1:])
        try:
            data = json.loads(cleaned)
            return data if isinstance(data, dict) else {}
        except json.JSONDecodeError:
            start = cleaned.find("{")
            end = cleaned.rfind("}")
            if start != -1 and end > start:
                try:
                    data = json.loads(cleaned[start : end + 1])
                    return data if isinstance(data, dict) else {}
                except json.JSONDecodeError:
                    return {}
            return {}
