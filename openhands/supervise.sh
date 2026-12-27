#!/usr/bin/env bash
# Keeps start.sh running: a crash costs a couple of seconds instead of a dead UI.
#
#   ./supervise.sh start    run the stack in the background (restarts on exit)
#   ./supervise.sh stop     stop the supervisor and the stack; runs and their
#                           sandboxes stay, `stop --hard` kills those too
#   ./supervise.sh status   show what is up
#   ./supervise.sh logs     follow the supervisor log
set -u
cd "$(dirname "$0")"
ROOT="$(pwd)"
LOG_DIR="${OH_LOG_DIR:-$ROOT/logs}"
PIDFILE="$LOG_DIR/supervise.pid"
LOGFILE="$LOG_DIR/stack.log"
mkdir -p "$LOG_DIR"

health() { curl -sf -m 3 -o /dev/null "http://127.0.0.1:${OH_PORT:-12000}/"; }

# The sandbox is stopped when it looks idle, and a stopped sandbox takes the
# whole stack with it. This is best effort: it only helps if the platform counts
# traffic through its own gateway as activity.
keep_warm() {
  local interval="${OH_KEEPWARM_SECONDS:-60}" urls="${OH_PUBLIC_URL:-}"
  [ "$interval" -gt 0 ] || return 1
  if [ -n "${RUNTIME_URL:-}" ]; then
    urls="$urls $RUNTIME_URL ${RUNTIME_URL/\/\/\//://work-1-}"
  fi
  # the public host the person actually opens; wakes the sandbox if the
  # platform paused it after a quiet spell
  urls="$urls ${OH_PUBLIC_URL:-https://work-1-rhgbjllryhisvrsc.prod-runtime.all-hands.dev}"
  [ -n "${urls// /}" ] || return 1
  while true; do
    sleep "$interval"
    for u in $urls; do curl -sf -m 10 -o /dev/null "$u/" || true; done
  done
}

# Keys expire while the stack runs; a stale one turns every prompt into an auth
# error, so keep it fresh.
keep_llm_fresh() {
  local interval="${OH_LLM_REFRESH_SECONDS:-1800}"
  [ -x "$ROOT/.venv/bin/python" ] || return 1
  while true; do
    sleep "$interval"
    "$ROOT/.venv/bin/python" "$ROOT/refresh_llm.py" || true
  done
}

loop() {
  trap 'kill "$CHILD" 2>/dev/null; exit 0' INT TERM
  CHILD=
  keep_warm &
  WARM=$!
  keep_llm_fresh &
  LLM=$!
  trap 'kill "$CHILD" "$WARM" "$LLM" 2>/dev/null; exit 0' INT TERM
  while true; do
    echo "[$(date -Is)] starting stack"
    "$ROOT/start.sh" &
    CHILD=$!
    misses=0
    while kill -0 "$CHILD" 2>/dev/null; do
      sleep 10
      if health; then
        misses=0
      else
        misses=$((misses + 1))
        echo "[$(date -Is)] health check failed ($misses)"
        # start.sh already restarts the halves it can see die; this catches the
        # case where they are alive but wedged, and the port is not answering.
        if [ "$misses" -ge 3 ]; then
          echo "[$(date -Is)] wedged, killing the stack for a clean restart"
          kill "$CHILD" 2>/dev/null
          break
        fi
      fi
    done
    wait "$CHILD"
    echo "[$(date -Is)] stack exited rc=$?, restarting in 2s"
    sleep 2
  done
}

running() { [ -f "$PIDFILE" ] && kill -0 "$(cat "$PIDFILE")" 2>/dev/null; }

case "${1:-start}" in
  start)
    if running; then
      echo "supervisor already running (pid $(cat "$PIDFILE"))"
      exit 0
    fi
    setsid nohup bash "$0" __loop </dev/null >>"$LOGFILE" 2>&1 &
    echo $! >"$PIDFILE"
    echo "supervisor pid $(cat "$PIDFILE"), log $LOGFILE"
    ;;
  stop)
    if running; then
      kill -TERM "$(cat "$PIDFILE")" 2>/dev/null
      for _ in $(seq 1 20); do running || break; sleep 0.5; done
      running && kill -KILL "$(cat "$PIDFILE")" 2>/dev/null
    fi
    rm -f "$PIDFILE"
    # The supervisor stops start.sh, which stops the app server and the proxy.
    # Anything still holding the ports is a leftover from an older start, so
    # sweep by the paths this checkout owns before declaring success.
    # Sandboxes are left alone: they are recorded on disk and the next app
    # server picks them up, so stop/start keeps live runs. `stop --hard` wipes
    # them (they cost a few hundred MB each).
    patterns=("$ROOT/start.sh" "$ROOT/proxy.py" "$ROOT/.venv/bin/python -m uvicorn")
    if [ "${2:-}" = '--hard' ]; then
      patterns+=("$ROOT/.venv/bin/python -m openhands.agent_server")
    fi
    for pattern in "${patterns[@]}"; do
      for pid in $(pgrep -f "$pattern"); do kill "$pid" 2>/dev/null; done
    done
    sleep 2
    for pattern in "${patterns[@]}"; do
      for pid in $(pgrep -f "$pattern"); do kill -9 "$pid" 2>/dev/null; done
    done
    curl -sf -m 2 -o /dev/null "http://127.0.0.1:${OH_PORT:-12000}/" && echo "warning: something still answers on ${OH_PORT:-12000}"
    echo stopped
    ;;
  status)
    if running; then echo "supervisor: running (pid $(cat "$PIDFILE"))"; else echo "supervisor: stopped"; fi
    curl -s -o /dev/null -m 3 -w "proxy :12000 %{http_code}\n" "http://127.0.0.1:${OH_PORT:-12000}/" || echo "proxy :12000 down"
    curl -s -o /dev/null -m 3 -w "app server :12003 %{http_code}\n" "http://127.0.0.1:${OH_INTERNAL_PORT:-12003}/api/v1/web-client/config" || echo "app server :12003 down"
    pgrep -fc "$ROOT/.venv/bin/python -m openhands.agent_server" | xargs -r echo "sandboxes running:"
    ;;
  logs) tail -f "$LOGFILE" ;;
  __loop) loop ;;
  *) echo "usage: $0 {start|stop|status|logs}" >&2; exit 2 ;;
esac
