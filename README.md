# AkhadaAI — Voice-First Hinglish AI Gym & Accountability Coach

> **Sarvam Year-End Hackathon (Dec 25 – 30, 2026) · Track: Resolution 02 — Hit the Gym**  
> **Live App:** **[https://akhada.neptuneinfotech.in](https://akhada.neptuneinfotech.in)** · **API Health:** [akhada.neptuneinfotech.in/health](https://akhada.neptuneinfotech.in/health)

AkhadaAI helps Indian gym-goers stick to their fitness resolutions by turning voice into action:
1. **Morning Wake-Up & Accountability Call (Spokiva + Sarvam)** — Places real outbound PSTN calls via **Spokiva Voice AI** (`api.spokiva.in`) paired with a personalized Hinglish script (`Sarvam 105B`) and instant `Bulbul v4 Flash` voice preview.
2. **Hands-Free Gym Voice Coach** — Tap & speak mid-workout (*"Bench press 60kg 10 reps done"*); AkhadaAI transcribes Hinglish speech (`Saaras v4`), parses sets/reps/calories (`Sarvam 105B`), speaks back instant coaching + rest cues (`Bulbul v4 Flash`), and starts your rest timer.
3. **Workout & Diet PDF Scanner** — Upload any trainer PDF or meal chart (`Document AI / sarvam-vision-v1`) to extract exercises, protein, and calorie targets.
4. **Excuse & Cheat-Meal Judge** — Calibrated probability scoring (`Sarvam Prism /v2/systemone`) tells you whether an excuse is legit recovery or pure procrastination.
5. **10-Language Pan-Indian Fitness Companion** — Voice, scripts, UI presets, and plan translations across **10 Indian languages**: Hinglish/Hindi (`hi-IN`), Indian English (`en-IN`), Gujarati (`gu-IN`), Marathi (`mr-IN`), Tamil (`ta-IN`), Telugu (`te-IN`), Kannada (`kn-IN`), Malayalam (`ml-IN`), Bengali (`bn-IN`), and Punjabi (`pa-IN`) via `Mayura` (`mayura:v1`).

---

## Sarvam AI + Spokiva Stack

| Component | Model / Service | Usage in AkhadaAI |
|---|---|---|
| **Saaras v4** | `saaras:v4` (`codemix` + `keyterms`) | 10-language & Hinglish speech-to-text for gym logging (`POST /speech-to-text`) |
| **Sarvam 105B** | `sarvam-105b-conversations` & `sarvam-105b` | Structured workout JSON extraction, coaching replies, & wake-up scripts (`POST /v2/chat/completions`) |
| **Bulbul v4 Flash / v3** | `bulbul:v4-flash` + `bulbul:v3` | Energetic regional sports coach voice synthesis across 10 languages (`POST /text-to-speech`) |
| **Sarvam Prism** | `sarvam-prism` | Calibrated `noul` / `score` / `choice` Decisions API for excuse judging (`POST /v2/systemone`) |
| **Document AI** | `sarvam-vision-v1` | Asynchronous PDF/image parsing for gym routines & diet charts (`POST /doc-ai/v1/job/parse`) |
| **Mayura** | `mayura:v1` | Colloquial translation of workout summaries across Indian languages (`POST /translate`) |
| **Voice Agents (Spokiva)** | `api.spokiva.in` (`X-Spokiva-API-Key`) | Outbound PSTN wake-up accountability calls (`POST /integrations/akhada/dispatch-call`) powered by Sarvam LLM/STT/TTS |

---

## Architecture & Engineering Docs

- [System Architecture](docs/ARCHITECTURE.md)
- [Sarvam AI Integration Reference](docs/SARVAM_INTEGRATION.md)
- [Zero-Load Production Deployment Guide](docs/DEPLOYMENT.md)
- Agent Rules & Skills: [AGENTS.md](AGENTS.md), [CLAUDE.md](CLAUDE.md), `.agents/skills/`

```mermaid
flowchart LR
    U[Gym User / Mic / PDF] --> FE[Next.js Standalone UI]
    FE --> API[FastAPI + CreditGuardLimiter]
    API --> STT[Saaras v4 STT]
    API --> LLM[Sarvam 105B Conversations]
    API --> TTS[Bulbul v4 Flash TTS]
    API --> PRISM[Sarvam Prism Decisions]
    API --> DOC[Document AI sarvam-vision-v1]
    API --> TR[Mayura Translate]
    API --> DB[(SQLite)]
    API --> SPK[Spokiva Voice AI PSTN Calls]
```

---

## Production Safety & Zero-Load CI/CD
- **Credit Guard Rate Limiter** (`backend/app/rate_limit.py`): Per-IP hourly limit + daily AI call cap protecting Sarvam API credits on public deployments.
- **Zero Server Build Load** (`.github/workflows/deploy.yml`): GitHub Actions runs `pytest`, ESLint, and `next build` (`output: "standalone"`), shipping a pre-built tarball (`deploy.sh`) to PM2 behind nginx.

---

## Quick Setup (Local)

### Prerequisites
- Python 3.11+ (or `uv`)
- Node.js 18+
- A Sarvam AI API Key from [Indus Key Management](https://indus.sarvam.ai/key-management)

### 1. Configure Environment
```bash
cp .env.example .env
# Edit .env and set SARVAM_API_KEY=<your_key>
```

### 2. Start Backend (FastAPI)
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Run backend tests:
```bash
cd backend
.venv/bin/python -m pytest -v
```

### 3. Start Frontend (Next.js)
```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:3000** (or **https://akhada.neptuneinfotech.in** for the live deployment).

---

## License
MIT — Built by [NeptuneInfotech](https://github.com/NeptuneInfotech) for the Sarvam Year-End Hackathon 2026.
