---
name: akhada-ci-cd
description: Zero-server-load CI/CD deployment pattern for AkhadaAI on DigitalOcean behind Cloudflare + nginx + PM2.
---

# AkhadaAI Zero-Load CI/CD Skill

## Core Principles
1. **Build on GitHub Actions Runner, NEVER on Production Server:**
   - `frontend/` uses `output: "standalone"` in `next.config.ts`.
   - `.github/workflows/deploy.yml` runs `npm ci` + `npm run build`, packages `.next/standalone` + `.next/static` + `public` into `akhada-frontend.tar.gz`, and SCPs it to `/tmp/` on the server.
   - Server only extracts the tarball and restarts PM2 (`./deploy.sh`). Zero RAM spikes on the 4GB prod host.
2. **Same-Origin Reverse Proxy (`akhada.neptuneinfotech.in`):**
   - Nginx routes `/api/*` and `/health` → `127.0.0.1:8015` (FastAPI `akhada-backend`).
   - Nginx routes `/` → `127.0.0.1:3015` (Next.js standalone `akhada-frontend`).
   - Set `NEXT_PUBLIC_API_URL=""` during CI build so browser requests hit same-origin `/api/*` with zero CORS issues.
3. **Credit Guard Protection:**
   - Always keep `RATE_LIMIT_ENABLED=true` in production `.env` and pass `X-Forwarded-For` / `CF-Connecting-IP` in nginx.
