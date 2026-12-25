#!/usr/bin/env bash
# Zero-load server deployment script:
# Extracts prebuilt Next.js standalone artifact from /tmp/akhada-frontend.tar.gz,
# syncs Python backend deps, and restarts PM2 processes.
set -euo pipefail

cd "$(dirname "$0")"
ARTIFACT="/tmp/akhada-frontend.tar.gz"

echo "1) Syncing Python backend dependencies..."
if [ ! -d backend/.venv ]; then
  python3 -m venv backend/.venv
fi
backend/.venv/bin/pip install -q --no-cache-dir -r backend/requirements.txt

if [ -f "$ARTIFACT" ]; then
  echo "2) Extracting prebuilt Next.js standalone frontend..."
  [ -d frontend/.next/standalone ] && rm -rf /tmp/akhada-standalone-bak && cp -r frontend/.next/standalone /tmp/akhada-standalone-bak || true
  rm -rf /tmp/akhada-deploy-staging
  mkdir -p /tmp/akhada-deploy-staging
  tar -xzf "$ARTIFACT" -C /tmp/akhada-deploy-staging
  mkdir -p frontend/.next
  rm -rf frontend/.next/standalone
  mv /tmp/akhada-deploy-staging frontend/.next/standalone
  rm -f "$ARTIFACT"
else
  echo "⚠️  $ARTIFACT not found — skipping frontend artifact swap"
fi

echo "3) Restarting PM2 processes..."
pm2 startOrReload ops/ecosystem.config.cjs --update-env
pm2 save

echo "✅ AkhadaAI deployed cleanly with zero server build load."
