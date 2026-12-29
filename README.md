# AkhadaAI — Voice-First Indian AI Gym & Accountability Coach

> **Sarvam Year-End Hackathon (Dec 25 – 30, 2026) · Track: Resolution 02 — Hit the Gym**  
> **Live App (PWA):** **[https://akhada.neptuneinfotech.in](https://akhada.neptuneinfotech.in)** · **Cowork MCP:** **[akhada.neptuneinfotech.in/mcp](https://akhada.neptuneinfotech.in/mcp)** · **API Health:** **[akhada.neptuneinfotech.in/health](https://akhada.neptuneinfotech.in/health)**

**AkhadaAI** helps Indian gym-goers keep their fitness resolutions in **10 Indian languages + Indian English (`11` total)** by combining **all 11 Sarvam AI products** with real outbound PSTN phone calls via **Spokiva Voice AI** (`NeptuneInfotech`'s voice agent engine powered natively by Sarvam LLM, STT, and TTS).

---

## Visual Walkthrough

| Live Dashboard (11-Language UI) | Sculpted 3D Gym Studio (`/3d`) |
|---|---|
| ![AkhadaAI Dashboard](docs/dashboard.png) | ![AkhadaAI 3D Gym Studio](docs/3d-gym.png) |
| **Per-Member Mon–Sun Workout Card** | **Hands-Free Coach & Dictate Journal** |
| ![Member Weekly Workout Card](docs/weekly-card.png) | ![Hands-Free Coach & Dictate](docs/dictate.png) |
| **Spokiva Telephony & Sarvam Prism Judge** | **System Architecture & Stack Sketch** |
| ![Spokiva & Sarvam Prism](docs/prism.png) | ![AkhadaAI Concept Sketch](docs/sketch.jpg) |

---

## Core Capabilities

1. **Morning PSTN Wake-Up Call (`Spokiva Voice AI` + `Sarvam 105B` + `Content Studio` + `Voice Agents`)**  
   Places genuine outbound PSTN calls (`+918031337007`) via **Spokiva Voice AI** (`api.spokiva.in`) running **Sarvam 105B Conversations + Saaras v4 + Bulbul v4 Flash**, exposes a sub-50ms **Samvaad Voice Agent webhook** (`/api/samvaad/tool`), or previews scripts in a consent-verified cloned trainer voice via **Content Studio**.
2. **Hands-Free Gym Coach & Progressive Overload PR Tracker (`Saaras v4` + `Sarvam 105B` + `Bulbul v4 Flash`)**  
   Speak sets or meals mid-workout (*"Bench press 60kg 10 reps done"* or *"150g paneer bhurji aur 2 roti"*); AkhadaAI transcribes Hinglish/regional speech, logs sets & meal macros cleanly, starts a rest countdown timer, plays energetic native coaching audio, calculates your **next progressive overload PR target** (`+2.5kg` or `+2 reps`), and exports a 1-click **Share PR Card PNG**.
3. **Post-Workout Recovery Voice Journal (`Sarvam Dictate`)**  
   Dictate 15–60s reflections on soreness, sleep, or PRs; **Sarvam Dictate** transcribes clean punctuated notes while Sarvam 105B scores daily readiness (`1–10`).
4. **Indian Meal & Food Label Vision Scanner (`Sarvam Token Factory · glm5.3-flash`)**  
   Upload any Indian thali, meal plate, or packaged snack label photo — Token Factory Vision estimates calories, protein, carbs, fats, hidden sugar/oil flags, updates the live daily macro bar, and suggests a healthier Indian gym swap.
5. **Trainer Workout / Diet PDF Scanner & Translator (`Document AI` + `Mayura` + `Sarvam Translate`)**  
   Upload PDF or image workout/diet routines (`sarvam-vision-v1`), extract structured macros & exercises, and translate summaries across Indian languages.
6. **Excuse & Cheat-Meal Discipline Judge (`Sarvam Prism`)**  
   Calibrated probability scoring (`noul`, `score`, `choice` on `/v2/systemone`) tells you whether skipping today is legitimate recovery or pure procrastination — followed by a localized coach roast.
7. **Sarvam Indus Cowork Connector (`MCP /mcp` + Bundled Skill)**  
   Connect **Indus Cowork** cleanly with zero auth at `https://akhada.neptuneinfotech.in/mcp` (`get_workout_summary`, `get_overload_targets`, `get_meal_nutrition_status`, `evaluate_fitness_excuse`). See [docs/cowork.md](docs/cowork.md).
8. **Multi-Member Auth & Customizable Mon–Sat + Sunday Rest Workout Card (`/api/auth/*`, `/api/weekly-card*`)**  
   Supports 100+ gym members & trainers (`Member Login` / `Join Gym` with salted PBKDF2 auth tokens) syncing personal logs across mobile and gym kiosks, plus guest isolation (`My Log` ↔ `Sample Demo`), per-member customizable **Mon–Sat + Sunday Rest Workout Card** (`6-Day Split`, `Push/Pull/Legs`, `Fat Loss + HIIT`, or **Sarvam 105B AI Custom Split**), and 1-click PNG export.
9. **Walkable Sculpted 3D Akhada Gym Studio (`/3d`) & 100% 11-Language UI**  
   Procedural Three.js gym at **[akhada.neptuneinfotech.in/3d](https://akhada.neptuneinfotech.in/3d)** featuring edge-to-edge **Fullscreen mode**, 1-tap **Camera Reset**, **sculpted articulated anatomical 3D athletes** (bench press, hex-dumbbell curls, treadmill sprints, yoga push-ups, Coach Vikram, and waving Receptionist Diya), plus **complete UI localization (`src/lib/i18n.ts`)** across all 11 languages.

---

## All 11 Sarvam Products Wired Live

| # | Sarvam Product | Model / Endpoint | Exact Role in AkhadaAI |
|---|---|---|---|
| 1 | **Saaras v4** | `saaras:v4` (`/speech-to-text`, `codemix` + gym `keyterms`) | Live hands-free gym voice transcription |
| 2 | **Sarvam 105B** | `sarvam-105b-conversations` (`/v2/chat/completions`) | Workout/meal extraction, coaching replies, AI Mon–Sun splits, wake-up scripts & PDF structuring |
| 3 | **Token Factory (Vision)** | `glm5.3-flash` (`/v2/chat/completions`, multimodal `image_url`) | Meal plate & packaged nutrition label macro + swap analysis |
| 4 | **Bulbul v4 Flash** | `bulbul:v4-flash` (`/text-to-speech`) | Native energetic regional coach audio across all **11** languages |
| 5 | **Sarvam Dictate** | `dictate` (`/dictate`) | Long-form punctuated recovery & soreness journaling |
| 6 | **Sarvam Prism** | `sarvam-prism` (`/v2/systemone`) | Calibrated `noul` / `score` / `choice` excuse probability verdict |
| 7 | **Document AI** | `sarvam-vision-v1` (`/doc-ai/v1/job/parse`) | Async OCR & markdown parsing of trainer PDFs and diet charts |
| 8 | **Mayura & Translate** | `mayura:v1` & `sarvam-translate:v1` (`/translate`) | Regional workout summary translation across Indian scripts |
| 9 | **Content Studio** | `voice_cloning` (`create_voice`, `convert`, `list_voices`) | Consent-verified trainer/self voice cloning for wake-up calls |
| 10 | **Voice Agents (Samvaad + Spokiva Core)** | `/api/samvaad/*` + `api.spokiva.in` PSTN | Live outbound wake-up calls (`+918031337007`) + sub-50ms in-call tool webhook |
| 11 | **Cowork (MCP Connector)** | `/mcp` & `/api/mcp` (`JSON-RPC 2.0`) | Zero-auth MCP server (`tools/list`, `tools/call`) + `cowork/akhada-coach` skill |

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
    U[Gym User / Mic / Camera / PDF] --> FE[Next.js 11-Lang PWA + 3D Akhada /3d]
    CW[Sarvam Indus Cowork] -->|/mcp JSON-RPC 2.0| FE
    FE -->|X-Akhada-Session & Bearer Auth| API[FastAPI + GZip + CreditGuardLimiter]
    API --> STT[Saaras v4 & Sarvam Dictate]
    API --> LLM[Sarvam 105B Conversations]
    API --> TF[Token Factory Vision glm5.3-flash]
    API --> TTS[Bulbul v4 Flash & Content Studio Clone]
    API --> PRISM[Sarvam Prism /v2/systemone]
    API --> DOC[Document AI + Mayura / Translate]
    API --> MCP[Cowork MCP & Samvaad Webhook]
    API --> DB[(SQLite + Overload PR & Weekly Card Engine)]
    API --> SPK[Spokiva Voice AI PSTN Calls]
    SPK -->|Core Pipeline| SARVAM_VOICE[Sarvam 105B + Saaras v4 + Bulbul v4]
```

### Engineering Docs, Cowork & Eval Report Card
- [Cowork MCP Setup Guide](docs/cowork.md) & [Bundled Cowork Skill](cowork/akhada-coach/SKILL.md)
- [Voice Agents — Samvaad + Spokiva Core](docs/voice-agent.md)
- [Automated Test & Multilingual Eval Report Card (`51/51` Passing)](docs/REPORT_CARD.md)
- [System Architecture](docs/ARCHITECTURE.md) · [Sarvam AI Integration Reference](docs/SARVAM_INTEGRATION.md) · [Deployment Guide](docs/DEPLOYMENT.md)
- Agent Rules & Skills: [AGENTS.md](AGENTS.md), [CLAUDE.md](CLAUDE.md), `.agents/skills/`

---

## Mobile PWA Install & Quick Setup

### Install on Android / iOS (No App Store Needed)
1. Open **[https://akhada.neptuneinfotech.in](https://akhada.neptuneinfotech.in)** on Chrome (Android) or Safari (iOS).
2. Tap **Install App** / **Add to Home Screen** (`manifest.json` standalone PWA enabled).
3. Follow the on-screen 3-step Quick Start guide (`Pick Language -> Coach Mic / Preset -> Meal Scan or Live Wake-Up Call`), or click **3D Gym** (`/3d`) to walk the virtual studio.

### Local Development & Test Verification
```bash
cp .env.example .env
# Edit .env and set SARVAM_API_KEY=<your_key>

cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
.venv/bin/python -m pytest tests/ -v   # 51/51 passing
uvicorn app.main:app --reload --port 8000

cd ../frontend
npm install
npm run lint && npm run build
npm run dev
```

---

## License
MIT — Built by [NeptuneInfotech](https://github.com/NeptuneInfotech) for the Sarvam Year-End Hackathon 2026.
