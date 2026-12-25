---
name: sarvam-voice-pipeline
description: Build and maintain the Hinglish gym voice pipeline using Saaras v4 STT, Sarvam 105B Conversations, Bulbul v4 Flash TTS, and Mayura translation.
---

# Sarvam Voice Pipeline Skill

## Pipeline Sequence (`/api/coach/voice-turn`)
1. **Audio Upload → `Saaras v4`:**
   - Pass MIME type mapped from file extension (`webm`, `wav`, `mp3`, `m4a`, `ogg`).
   - Use `model="saaras:v4"`, `mode="codemix"`, and `GYM_KEYTERMS` (`bench press`, `squat`, `deadlift`, `reps`, `kg`, `protein`, `paneer`, etc.) for accurate Roman/Devanagari Hinglish capture.
2. **Reasoning & Extraction → `Sarvam 105B Conversations`:**
   - Call `client.chat.completions_v2(model="sarvam-105b-conversations", response_format={"type": "json_object"})`.
   - Include active Document AI fitness plan summary + last 5 workout logs as context.
   - Keep `coach_reply` under 35 words in conversational Hinglish/regional tone so TTS latency stays low.
3. **Speech Synthesis → `Bulbul v4 Flash`:**
   - Call `client.text_to_speech.convert(model="bulbul:v4-flash", output_audio_codec="mp3", enable_preprocessing=True)`.
   - Use `LANGUAGE_SPEAKER_MAP` (`hi-IN -> ratan_hi_sports`, `en-IN -> ashwin_en_sports_energetic`, `gu-IN -> bhavik_gu_conversation`, etc.).
   - Always base64-encode/decode properly; never write raw JSON strings as audio files.
