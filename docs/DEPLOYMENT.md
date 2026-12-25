# Production Deployment Guide (`akhada.neptuneinfotech.in`)

This deployment setup keeps **zero heavy build load** on the DigitalOcean production server (`4 GB` RAM host).

## 1. DNS & Cloudflare Setup
1. Create a **proxied (Orange Cloud)** `A` record for `akhada.neptuneinfotech.in` pointing to your server IP.
2. Keep Cloudflare SSL mode on **Full** (or **Full (strict)** once the origin certificate is installed).

## 2. One-Time Server Bootstrap
```bash
mkdir -p /var/www/akhada-ai
cd /var/www/akhada-ai
git clone https://github.com/NeptuneInfotech/akhada-ai.git .
cp .env.example .env
# Edit .env and set SARVAM_API_KEY + NEXT_PUBLIC_API_URL=""

cd backend
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt

# Start backend + standalone frontend via PM2
cd /var/www/akhada-ai
pm2 start ops/ecosystem.config.cjs
pm2 save
```

Install the nginx site from `ops/nginx/akhada.neptuneinfotech.in.conf` (and SSL cert path), then run:
```bash
nginx -t && systemctl reload nginx
```

## 3. Automated GitHub Actions CI/CD
Configure these repository secrets in GitHub (`Settings → Secrets and variables → Actions`):
- `SSH_HOST` — Server IP
- `SSH_USER` — `root`
- `SSH_PRIVATE_KEY` — Deploy SSH private key
- `DEPLOY_PATH` — `/var/www/akhada-ai`

Every push to `main`:
1. Runs `pytest` + ESLint + `next build` (`output: "standalone"`) **on the GitHub runner**.
2. Packages `akhada-frontend.tar.gz` and uploads it via SCP to `/tmp/`.
3. Pulls backend code on the server, syncs Python deps, swaps `.next/standalone`, and restarts PM2 cleanly (`./deploy.sh`).
