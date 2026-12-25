#!/usr/bin/env bash
# Keeps start.sh running: a crash costs a couple of seconds instead of a dead UI.
#
#   ./supervise.sh start    run the stack in the background (restarts on exit)
#   ./supervise.sh stop     stop the supervisor, the stack and any sandboxes
#   ./supervise.sh status   show what is up
#   ./supervise.sh logs     follow the supervisor log
set -u
cd "$(dirname "$0")"
ROOT="$(pwd)"
LOG_DIR="${OH_LOG_DIR:-$ROOT/logs}"
PIDFILE="$LOG_DIR/supervise.pid"
LOGFILE="$LOG_DIR/stack.log"
mkdir -p "$LOG_DIR"

loop() {
  trap 'kill "$CHILD" 2>/dev/null; exit 0' INT TERM
  CHILD=
  while true; do
    echo "[$(date -Is)] starting stack"
    "$ROOT/start.sh" &
    CHILD=$!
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
    setsid nohup bash "$0" __loop >>"$LOGFILE" 2>&1 &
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
    # The supervisor stops start.sh, which stops the app server and the proxy;
    # the conversation sandboxes are its grandchildren and outlive it.
    for pid in $(pgrep -f "$ROOT/.venv/bin/python -m openhands.agent_server"); do
      kill "$pid" 2>/dev/null
    done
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
