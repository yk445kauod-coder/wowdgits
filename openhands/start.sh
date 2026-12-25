#!/usr/bin/env bash
# Run the OpenHands app server (original web UI) with the pinned openhands-ai
# wheel from .venv.
#
# Two details this script takes care of:
#  * The container is itself an OpenHands runtime and exports OH_* variables
#    pointing at its own persistence dir and internal server; inheriting them
#    would make this server write to the runtime's database.
#  * The app looks for the SPA at ./frontend/build relative to the working
#    directory, and the working directory must NOT contain an `openhands/`
#    source tree, otherwise the vendored sources shadow the installed package.
#    So the built frontend is staged here and the server runs from this dir.
set -u
cd "$(dirname "$0")"
ROOT="$(pwd)"
REPO="$ROOT/vendor/OpenHands"
VENV="$ROOT/.venv"
PORT="${OH_PORT:-12000}"
INTERNAL_PORT="${OH_INTERNAL_PORT:-12003}"
BUILD="$REPO/frontend/build"

if [ ! -f "$BUILD/index.html" ]; then
  echo "frontend is not built; run: cd $REPO/frontend && npm ci && npm run build" >&2
  exit 1
fi

mkdir -p "$ROOT/frontend"
rm -rf "$ROOT/frontend/build"
cp -a "$BUILD" "$ROOT/frontend/build"

for name in $(env | sed -n 's/^\(OH_[A-Za-z0-9_]*\)=.*/\1/p'); do unset "$name"; done
for name in RUNTIME RUNTIME_ID RUNTIME_URL SESSION_API_KEY FILE_STORE_PATH DB_HOST DB_PORT DB_NAME DB_USER DB_PASS WEB_HOST; do
  unset "$name"
done

# The process sandbox spawns `python -m openhands.agent_server`, so the venv
# interpreter has to win on PATH.
export PATH="$VENV/bin:$PATH"
export HOME="${HOME:-/home/openhands}"
export RUNTIME=local
export OH_PORT="$PORT"
export OH_APP_SERVER="http://127.0.0.1:$INTERNAL_PORT"
# Portless on purpose: the UI keeps this port when it swaps in the page
# hostname, and the published URL is https on 443, not 12000.
export OH_AGENT_PUBLIC_URL="${OH_AGENT_PUBLIC_URL:-http://localhost}"
export OH_PERSISTENCE_DIR="${OH_DATA_DIR:-$ROOT/data}"
export OH_LOG_LEVEL="${OH_LOG_LEVEL:-INFO}"
export OH_TELEMETRY_CONSENT=false

"$VENV/bin/python" "$ROOT/patch_venv.py"

# The app server listens on a private port; proxy.py owns the published one and
# forwards the per-conversation agent sockets, which the browser opens against
# the page's port number.
"$VENV/bin/python" -m uvicorn openhands.app_server.app:app \
  --host 127.0.0.1 --port "$INTERNAL_PORT" --log-level info &
APP_PID=$!
trap 'kill "$APP_PID" 2>/dev/null' EXIT INT TERM

for _ in $(seq 1 60); do
  curl -sf "http://127.0.0.1:$INTERNAL_PORT/api/v1/web-client/config" >/dev/null 2>&1 && break
  sleep 1
done

exec "$VENV/bin/python" "$ROOT/proxy.py"
