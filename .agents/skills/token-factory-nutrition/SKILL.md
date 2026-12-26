---
name: token-factory-nutrition
description: Guidelines for multimodal Indian meal/label scanning with Sarvam Token Factory (glm5.3-flash), Dictate workout reflection journals, Content Studio voice cloning, and progressive overload tracking in AkhadaAI.
---

# Token Factory Vision, Dictate & Content Studio Skill

## 1. Sarvam Token Factory Multimodal Vision (`glm5.3-flash`)
- Use `model="glm5.3-flash"` on `client.chat.completions_v2(...)` with `response_format={"type": "json_object"}` and `max_tokens=500`.
- Always encode uploaded images (`PNG`/`JPG`/`WEBP`, max 8 MB) as base64 `data:{mime_type};base64,{b64}` inside `image_url`.
- Never use thinking models with low token budgets for JSON mode (`sarvam-105b-conversations` or `glm5.3-flash` avoid reasoning token starvation).
- Always provide Indian gym context (`protein_g`, `calories_est`, `sugar_g`, `indian_swap`, regional `coach_note`).

## 2. Sarvam Dictate (`client.dictate.transcribe`)
- Use `dictate.transcribe` for long-form post-workout soreness, sleep, and PR reflection notes (`POST /api/coach/dictate-journal`).
- Summarize punctuated transcripts into `recovery_score (1-10)`, `muscle_focus`, and `coach_takeaway` via `sarvam-105b-conversations`.

## 3. Content Studio Voice Cloning (`client.voice_cloning`)
- Always enforce explicit `consent_confirmed=true` validation (`HTTP 400` otherwise) in `POST /api/voices/clone`.
- Wire selected `cloned_voice_id` cleanly into `/api/wakeup/trigger` with automatic fallback to `bulbul:v4-flash` on error or empty audio.
