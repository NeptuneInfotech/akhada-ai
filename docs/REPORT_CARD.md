# AkhadaAI Engineering & Eval Report Card

Automated test, multilingual eval, and safety validation suite verified locally via FastAPI `TestClient` and Next.js production compiler.

## Suite Summary

| Suite | Scope | Verification Command | Result |
|---|---|---|---|
| **Backend API & Integration (`test_api.py`)** | Health/11 Sarvam products, Coach Voice/Text/Meal Auto-Log/Next-Target, 11-Language Eval Matrix, Dictate Journal, Meal Vision Scanner, Document AI + Mayura/Translate, Prism Excuse Judge, Content Studio Clone, Spokiva PSTN Guardrails, Cowork MCP JSON-RPC `/mcp` & `/api/mcp`, Samvaad Webhook `/api/samvaad/*`, Per-User Session & Multi-Member Auth Isolation, Weekly Gym Card Isolation, Security & Latency Headers | `backend/.venv/bin/python -m pytest backend/tests/test_api.py -v` | Passing (`37` cases incl. 11-lang parametrized runs) |
| **Core Helper & Multilingual Evals (`test_evals.py`)** | `_safe_json` fenced/nested extraction, all 11 `LANGUAGE_SPEAKER_MAP` speakers pinned to `bulbul:v4-flash`, `_audio_mime` detection, progressive overload PR math | `backend/.venv/bin/python -m pytest backend/tests/test_evals.py -v` | Passing (`14` cases) |
| **Total Backend Automated Tests** | Combined unit + integration + multilingual eval matrix | `backend/.venv/bin/python -m pytest backend/tests/ -v` | **`51 / 51` Passed** |

## 11-Language Coverage Verified

Every language routes cleanly through:
- **Coach (`Sarvam 105B` + `Bulbul v4 Flash`):** Non-empty speaker assignment verified on `bulbul:v4-flash` across `hi-IN`, `en-IN`, `gu-IN`, `mr-IN`, `ta-IN`, `te-IN`, `kn-IN`, `ml-IN`, `bn-IN`, `pa-IN`, `od-IN`.
- **Translation Routing:** `mayura:v1` (`hi-IN`, `en-IN`, `gu-IN`, `mr-IN`, `ta-IN`, `te-IN`, `kn-IN`, `ml-IN`, `bn-IN`, `pa-IN`) and `sarvam-translate:v1` (`od-IN` / Odia).
- **Discipline Eval (`Sarvam Prism`):** Verified calibrated probability scores (`allow_skip_or_cheat`, `NO_EXCUSES_GO` vs `LEGIT_RECOVERY`) and clean tier labels across all 11 language codes.

## Safety & Credit Guardrails Verified

- **Strict Voice Clone Consent Gate:** `/api/voices/clone` rejects submissions without explicit `consent_confirmed=true`.
- **Per-IP Rate Limiting (`CreditGuardLimiter`):** Heavy TTS/Vision/Dictate endpoints enforce windowed request caps (`429` returned beyond threshold) alongside daily outbound PSTN call caps on Spokiva dispatch.
- **HTTP Security & Compression:** FastAPI `GZipMiddleware`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, and `X-Process-Time-Ms` latency telemetry verified on all responses.
- **No Unauthenticated Secret Leakage:** `.env`, `/health`, and MCP `/mcp` responses strictly expose booleans and public schema metadata without API keys.
