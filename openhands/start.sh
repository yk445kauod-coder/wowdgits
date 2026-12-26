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

. "$ROOT/lib.sh"
ensure_venv "$ROOT" || { echo "the venv is broken and could not be repaired" >&2; exit 1; }
"$VENV/bin/python" "$ROOT/patch_venv.py"

if curl -sf -m 1 "http://127.0.0.1:$PORT/" >/dev/null 2>&1; then
  echo "something already serves port $PORT; not starting a second stack" >&2
  exit 1
fi

reap_orphan_sandboxes() {
  # Conversation sandboxes are children of the app server; when it dies they are
  # reparented to init and keep ~350 MB each alive for nobody.
  for pid in $(pgrep -f "$VENV/bin/python -m openhands.agent_server"); do
    [ "$(ps -o ppid= -p "$pid" | tr -d ' ')" = 1 ] || continue
    kill "$pid" 2>/dev/null && echo "reaped orphaned sandbox $pid"
  done
}

start_app_server() {
  reap_orphan_sandboxes
  "$VENV/bin/python" -m uvicorn openhands.app_server.app:app \
    --host 127.0.0.1 --port "$INTERNAL_PORT" --log-level info &
  APP_PID=$!
  for _ in $(seq 1 60); do
    curl -sf "http://127.0.0.1:$INTERNAL_PORT/api/v1/web-client/config" >/dev/null 2>&1 && return 0
    kill -0 "$APP_PID" 2>/dev/null || { echo "app server died during startup" >&2; return 1; }
    sleep 1
  done
  echo "app server did not become healthy in 60s" >&2
  return 1
}

start_proxy() {
  "$VENV/bin/python" "$ROOT/proxy.py" &
  PROXY_PID=$!
}

# The second published port hosts whatever app a sandbox is running, mounted at
# the root of that origin so absolute asset paths and websockets keep working.
start_preview() {
  OH_PREVIEW_PORT="${OH_PREVIEW_PORT:-12001}" "$VENV/bin/python" "$ROOT/preview.py" &
  PREVIEW_PID=$!
}

APP_PID=
PROXY_PID=
PREVIEW_PID=
trap 'kill $APP_PID $PROXY_PID $PREVIEW_PID 2>/dev/null; exit 0' EXIT INT TERM

start_app_server || exit 1
start_proxy
start_preview
# helpers, skills and MCP servers the agent should always find; waits for the app
# server itself, so it can run beside the stack instead of delaying it
("$VENV/bin/python" "$ROOT/capabilities.py" >> "$ROOT/logs/capabilities.log" 2>&1 &)

# The app server losing its sandbox registry is unavoidable when it dies, but a
# proxy crash is cheap to repair, so each half is restarted on its own.
app_failures=0
while true; do
  sleep 2
  if ! kill -0 "$PROXY_PID" 2>/dev/null; then
    echo "proxy exited, restarting it" >&2
    start_proxy
  fi
  if ! kill -0 "$PREVIEW_PID" 2>/dev/null; then
    echo "preview exited, restarting it" >&2
    start_preview
  fi
  if ! kill -0 "$APP_PID" 2>/dev/null; then
    app_failures=$((app_failures + 1))
    [ "$app_failures" -ge 5 ] && { echo "app server keeps dying, giving up" >&2; exit 1; }
    echo "app server exited, restarting it (failure $app_failures)" >&2
    start_app_server || exit 1
  fi
done
