#!/usr/bin/env bash
set -e

APP_PORT="${PORT:-8000}"
echo "[startup] Launching Mindful Creator API on ${APP_PORT}"

exec uvicorn app.main:app \
     --host 0.0.0.0 \
     --port "${APP_PORT}" \
     --workers 1 \
     --log-level info
