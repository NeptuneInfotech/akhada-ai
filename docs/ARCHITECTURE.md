# AkhadaAI — System Architecture

AkhadaAI is structured as a decoupled full-stack application optimized for Indian-language voice workflows and lightweight single-node deployment.

## Components

1. **Next.js Frontend (`frontend/`)**
   - Styled with the Neptune / AstroDisha Heritage Craft design system (Ivory Cream `#FBF6EC`, Royal Teal `#123A4B`, Brass Gold `#C9A24B`, Ruby Vermilion `#C0202E`).
   - Built as a standalone Node bundle (`output: "standalone"`) for minimal runtime RAM (~80 MB).
   - Captures microphone audio via browser `MediaRecorder` and plays Bulbul v4 MP3 audio streams inline.

2. **FastAPI Orchestration Layer (`backend/`)**
   - Exposes REST routes under `/api/coach/*`, `/api/plans/*`, `/api/judge`, `/api/wakeup/*`, and `/api/dashboard`.
   - Protects all AI endpoints with `CreditGuardLimiter` (`app/rate_limit.py`) supporting Cloudflare `CF-Connecting-IP` and `X-Forwarded-For` headers.
   - Persists workout logs, parsed Document AI routines, wake-up scripts, and Prism checks in SQLite (`akhada_ai.db`).

3. **Sarvam AI Integration Layer (`backend/app/services/sarvam_client.py`)**
   - Single `SarvamService` class authenticating via `api-subscription-key` (`SARVAM_API_KEY`).
   - Integrates 6 Sarvam capabilities: **Saaras v4**, **Sarvam 105B**, **Bulbul v4 Flash**, **Sarvam Prism**, **Document AI**, and **Mayura**.

4. **Optional Telephony Bridge (`backend/app/services/wakeup_bridge.py`)**
   - Dispatches live outbound PSTN calls when `SPOKIVA_DISPATCH_URL` + `SPOKIVA_API_KEY` are configured, with zero-config browser voice simulation fallback.
