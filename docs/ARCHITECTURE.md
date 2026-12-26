# AkhadaAI — System Architecture

AkhadaAI is structured as a decoupled full-stack application optimized for Indian-language voice, vision, and PSTN accountability workflows on single-node production servers.

## Components

1. **Next.js Frontend (`frontend/`)**
   - Styled with the **AstroDisha Light SaaS Theme** (Cool Light Canvas `#F8F7FC`, Pure White Cards `#FFFFFF`, Royal Violet `#7C3AED` / `#6D28D9`, Plus Jakarta Sans typography).
   - Equal-height `4+4+4` column layout (`max-width: 1440px`) with clean mode switchers inside each column so zero scrolling clutter obscures live controls.
   - Built as a standalone Node bundle (`output: "standalone"`) on GitHub Actions CI for minimal runtime RAM (~80 MB).
   - Captures microphone audio via browser `MediaRecorder` for both hands-free gym logging (`Saaras v4`) and long-form recovery journaling (`Sarvam Dictate`).

2. **FastAPI Orchestration Layer (`backend/`)**
   - REST API under `/api/coach/*`, `/api/plans/*`, `/api/nutrition/*`, `/api/voices/*`, `/api/judge`, `/api/wakeup/*`, and `/api/dashboard`.
   - Protects all AI endpoints with `CreditGuardLimiter` (`app/rate_limit.py`) supporting Cloudflare `CF-Connecting-IP` and `X-Forwarded-For` headers.
   - Computes rule-backed progressive overload recommendations (`compute_progressive_overload`) from recent SQLite workout history.
   - Persists workout logs, parsed Document AI routines, Token Factory meal scans, Dictate recovery journals, wake-up scripts, and Prism checks in SQLite (`akhada_ai.db`).

3. **Unified Sarvam AI Service (`backend/app/services/sarvam_client.py`)**
   - Single `SarvamService` authenticating via `api-subscription-key` (`SARVAM_API_KEY`).
   - Integrates **9 Sarvam capabilities**: `saaras:v4`, `sarvam-105b-conversations`, `glm5.3-flash` (Token Factory Vision), `bulbul:v4-flash`, `dictate`, `sarvam-prism`, `sarvam-vision-v1` (Document AI), `mayura:v1` / `sarvam-translate:v1`, and `voice_cloning` (Content Studio).

4. **Spokiva Voice AI Telephony Bridge (`backend/app/services/wakeup_bridge.py`)**
   - Connects directly to NeptuneInfotech's **Spokiva Voice AI** (`api.spokiva.in`) via `POST /api/v1/integrations/akhada/dispatch-call`.
   - Spokiva places real outbound PSTN phone calls (`+918031337007` Plivo caller ID) powered by **Sarvam 105B Conversations (LLM) + Saaras v4 (STT) + Bulbul v4 Flash (TTS)**, with zero-config browser voice fallback for demo numbers.
