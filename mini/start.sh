#!/usr/bin/env bash
# Start the mini-swe-agent host detached and wait for /api/health.
# Serves port 12001; port 12000 is the self-hosted OpenHands UI (../openhands).
set -u
cd "$(dirname "$0")"
CHECK_PORT="${MINI_PORT:-}"
if [ -z "$CHECK_PORT" ] && [ -n "${MINI_PORTS:-}" ]; then CHECK_PORT="${MINI_PORTS%%,*}"; fi
CHECK_PORT="${CHECK_PORT:-12001}"
if [ -f host.pid ] && kill -0 "$(cat host.pid)" 2>/dev/null; then
  echo "already running (pid $(cat host.pid))"
  exit 0
fi
nohup python3 host.py >> host.log 2>&1 &
echo $! > host.pid
for _ in $(seq 1 40); do
  if curl -sf "http://127.0.0.1:${CHECK_PORT}/api/health" >/dev/null 2>&1; then
    echo "mini-swe-agent host ready: http://0.0.0.0:${CHECK_PORT} (pid $(cat host.pid))"
    exit 0
  fi
  sleep 0.5
done
echo "host did not become ready; see host.log" >&2
tail -20 host.log >&2
exit 1
