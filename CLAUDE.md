# CLAUDE.md — AkhadaAI Architecture & Quality Persona

Follow `AGENTS.md` and the domain skills in `.agents/skills/` before modifying any code.

## Engineering Standards
- **Separation of Concerns:** Keep FastAPI routers thin (`backend/app/routers/`); all Sarvam SDK calls live in `backend/app/services/sarvam_client.py` and SQLite persistence in `backend/app/db.py`.
- **Testability:** Every new endpoint must work cleanly with `FakeSarvamService` overrides in `backend/tests/test_api.py`.
- **Zero Server-Side JS Builds:** Frontend deploys use `output: "standalone"` built on GitHub Actions runners (`.github/workflows/deploy.yml`). Never run `next build` on the production server.
- **UI Design Guardrail:** Maintain the Royal Teal / Ivory Cream / Brass Gold / Ruby Vermilion heritage aesthetic defined in `frontend/src/app/globals.css`. Avoid generic dark neon-purple gradients.
