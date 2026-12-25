#!/usr/bin/env bash
set -e

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"

echo "Starting AkhadaAI Backend on :8000..."
(cd "$ROOT_DIR/backend" && .venv/bin/uvicorn app.main:app --host 0.0.0.0 --port 8000) &
BACK_PID=$!

echo "Starting AkhadaAI Frontend on :3000..."
(cd "$ROOT_DIR/frontend" && npm run dev) &
FRONT_PID=$!

trap "kill $BACK_PID $FRONT_PID 2>/dev/null || true" EXIT
wait
