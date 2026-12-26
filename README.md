# AkhadaAI — Voice-First Indian AI Gym & Accountability Coach

> **Sarvam Year-End Hackathon (Dec 25 – 30, 2026) · Track: Resolution 02 — Hit the Gym**  
> **Live App:** **[https://akhada.neptuneinfotech.in](https://akhada.neptuneinfotech.in)** · **API Health:** **[akhada.neptuneinfotech.in/health](https://akhada.neptuneinfotech.in/health)**

**AkhadaAI** helps Indian gym-goers keep their fitness resolutions in **10 Indian languages + Indian English (`11` total)** by combining **9 Sarvam AI APIs** with live PSTN phone calls from **Spokiva Voice AI** (`NeptuneInfotech`'s voice agent engine powered natively by Sarvam LLM, STT, and TTS).

---

## Core Capabilities

1. **Morning PSTN Wake-Up Call (`Spokiva Voice AI` + `Sarvam 105B` + `Content Studio`)**  
   Places genuine outbound PSTN calls (`+918031337007`) via **Spokiva Voice AI** (`api.spokiva.in`) running **Sarvam 105B Conversations + Saaras v4 + Bulbul v4 Flash**, or previews audio in your cloned trainer voice via **Sarvam Content Studio Voice Cloning**.
2. **Hands-Free Gym Coach & Progressive Overload PR Tracker (`Saaras v4` + `Sarvam 105B` + `Bulbul v4 Flash`)**  
   Speak sets mid-workout (*"Bench press 60kg 10 reps done"*); AkhadaAI transcribes Hinglish/regional speech, logs sets & calories, starts a live rest timer, speaks encouragement, and calculates your **next progressive overload PR target** (`+2.5kg` or `+2 reps`).
3. **Post-Workout Recovery Voice Journal (`Sarvam Dictate`)**  
   Dictate 15–60s reflections on soreness, sleep, or PRs; **Sarvam Dictate** transcribes clean punctuated notes while Sarvam 105B scores daily readiness (`1–10`).
4. **Indian Meal & Food Label Vision Scanner (`Sarvam Token Factory · glm5.3-flash`)**  
   Upload any Indian thali, meal plate, or packaged snack label photo — Token Factory Vision estimates calories, protein, carbs, fats, hidden sugar flags, and suggests a healthier Indian gym swap with voice coaching.
5. **Trainer Workout / Diet PDF Scanner & Translator (`Document AI` + `Mayura` + `Sarvam Translate`)**  
   Upload PDF or image workout/diet routines (`sarvam-vision-v1`), extract structured macros & exercises, and translate summaries across Indian languages.
6. **Excuse & Cheat-Meal Discipline Judge (`Sarvam Prism`)**  
   Calibrated probability scoring (`noul`, `score`, `choice` on `/v2/systemone`) tells you whether skipping today is legitimate recovery or pure procrastination — followed by a localized coach roast.

---

## Which Sarvam Product Does What

| Sarvam Product | Model / Endpoint | Exact Role in AkhadaAI |
|---|---|---|
| **Saaras v4** | `saaras:v4` (`/speech-to-text`, `codemix` + gym `keyterms`) | Live hands-free gym voice transcription |
| **Sarvam 105B** | `sarvam-105b-conversations` (`/v2/chat/completions`) | Workout extraction, coaching replies, wake-up scripts & PDF structuring |
| **Token Factory (Vision)** | `glm5.3-flash` (`/v2/chat/completions`, multimodal `image_url`) | Meal plate & packaged nutrition label macro + swap analysis |
| **Bulbul v4 Flash** | `bulbul:v4-flash` (`/text-to-speech`) | Native energetic regional coach audio across all **11** languages |
| **Sarvam Dictate** | `dictate` (`/dictate`) | Long-form punctuated recovery & soreness journaling |
| **Sarvam Prism** | `sarvam-prism` (`/v2/systemone`) | Calibrated `noul` / `score` / `choice` excuse probability verdict |
| **Document AI** | `sarvam-vision-v1` (`/doc-ai/v1/job/parse`) | Async OCR & markdown parsing of trainer PDFs and diet charts |
| **Mayura & Translate** | `mayura:v1` & `sarvam-translate:v1` (`/translate`) | Regional workout summary translation across Indian scripts |
| **Content Studio** | `voice_cloning` (`create_voice`, `convert`, `list_voices`) | Consent-verified trainer/self voice cloning for wake-up calls |
| **Telephony (Spokiva)** | `api.spokiva.in` (`POST /integrations/akhada/dispatch-call`) | Outbound PSTN wake-up phone calls powered by Sarvam LLM/STT/TTS |

---

## 10 Indian Languages + Indian English (11 Total Verified Live)

| Language | Code | Bulbul v4 Flash Speaker | Translation Engine |
|---|---|---|---|
| **Hinglish / Hindi** | `hi-IN` | `ratan_hi_sports` | `mayura:v1` |
| **Gujarati** | `gu-IN` | `bhavik_gu_conversation` | `mayura:v1` |
| **Marathi** | `mr-IN` | `nilesh_mr_conversation` | `mayura:v1` |
| **Tamil** | `ta-IN` | `aravind_ta_ads` | `mayura:v1` |
| **Telugu** | `te-IN` | `tarun_te_narration` | `mayura:v1` |
| **Kannada** | `kn-IN` | `chetan_kn_conversation` | `mayura:v1` |
| **Malayalam** | `ml-IN` | `midhun_ml_companion` | `mayura:v1` |
| **Bengali** | `bn-IN` | `arnab_bn_conversation` | `mayura:v1` |
| **Punjabi** | `pa-IN` | `anand_pa_conversation` | `mayura:v1` |
| **Odia** | `od-IN` | `debasish_or_narration` | `sarvam-translate:v1` |
| **Indian English** | `en-IN` | `ashwin_en_sports_energetic` | `mayura:v1` |

---

## System Architecture

```mermaid
flowchart LR
    U[Gym User / Mic / Camera / PDF] --> FE[Next.js AstroDisha Light UI]
    FE --> API[FastAPI + CreditGuardLimiter]
    API --> STT[Saaras v4 & Sarvam Dictate]
    API --> LLM[Sarvam 105B Conversations]
    API --> TF[Token Factory Vision glm5.3-flash]
    API --> TTS[Bulbul v4 Flash & Content Studio Clone]
    API --> PRISM[Sarvam Prism /v2/systemone]
    API --> DOC[Document AI + Mayura / Translate]
    API --> DB[(SQLite + Overload PR Engine)]
    API --> SPK[Spokiva Voice AI PSTN Calls]
    SPK -->|Core Pipeline| SARVAM_VOICE[Sarvam 105B + Saaras v4 + Bulbul v4]
```

### Engineering Docs & Skills
- [System Architecture](docs/ARCHITECTURE.md)
- [Sarvam AI Integration Reference](docs/SARVAM_INTEGRATION.md)
- [Zero-Load Production Deployment Guide](docs/DEPLOYMENT.md)
- Agent Rules & Skills: [AGENTS.md](AGENTS.md), [CLAUDE.md](CLAUDE.md), `.agents/skills/`

---

## Quick Setup (Local)

### Prerequisites
- Python 3.11+
- Node.js 18+
- A Sarvam AI API Key from [Indus Key Management](https://indus.sarvam.ai/key-management)

### 1. Configure Environment
```bash
cp .env.example .env
# Edit .env and set SARVAM_API_KEY=<your_key>
```

### 2. Start & Test Backend (FastAPI)
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
.venv/bin/python -m pytest -v
uvicorn app.main:app --reload --port 8000
```

### 3. Build & Start Frontend (Next.js)
```bash
cd frontend
npm install
npm run lint && npm run build
npm run dev
```

Open **http://localhost:3000** (or **https://akhada.neptuneinfotech.in** for the live deployment).

---

## License
MIT — Built by [NeptuneInfotech](https://github.com/NeptuneInfotech) for the Sarvam Year-End Hackathon 2026.
