# AkhadaAI — Agent Rules & Engineering Guide

This repository powers **AkhadaAI**, a voice-first Hinglish AI Gym & Accountability Coach built by NeptuneInfotech for the Sarvam Year-End Hackathon (Resolution 02: Hit the Gym).

## Repository Layout
- `backend/` — Python 3.11+ FastAPI service (`app/services/sarvam_client.py`, `app/routers/*`, `app/rate_limit.py`, `tests/`)
- `frontend/` — Next.js App Router UI styled in the Neptune/AstroDisha Heritage Craft theme (`#123A4B` Royal Teal, `#FBF6EC` Ivory Cream, `#C9A24B` Brass Gold, `#C0202E` Vermilion Ruby)
- `.agents/skills/` — Domain skills for Sarvam voice pipeline, Prism decision evaluation, and zero-server-load CI/CD
- `docs/` — Architecture, Sarvam API integration contracts, and production deployment guide
- `ops/` — Nginx vhost and PM2 ecosystem config for `akhada.neptuneinfotech.in`

## Mandatory Sarvam API Conventions
1. Always authenticate with `api-subscription-key` via `SARVAM_API_KEY` from `.env` (never hardcode secrets).
2. Speech-to-Text: Use `saaras:v4` with `mode="codemix"` and fitness `keyterms` for Hinglish accuracy.
3. LLM: Use `sarvam-105b-conversations` for real-time voice/coaching turns (`response_format={"type": "json_object"}`) and `sarvam-105b` for structured Document AI plan extraction. Never use deprecated `sarvam-30b` or `sarvam-m`.
4. Text-to-Speech: Use `bulbul:v4-flash` with verified persona speakers (e.g., `ratan_hi_sports`, `ashwin_en_sports_energetic`).
5. Decisions: Use `sarvam-prism` via `/v2/systemone` (`noul`, `score`, `choice`) instead of brittle LLM prompt yes/no parsing.
6. Credit Protection: Keep `CreditGuardLimiter` (`app/rate_limit.py`) enabled on all AI endpoints in public deployments.
