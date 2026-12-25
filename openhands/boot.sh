#!/usr/bin/env bash
# Bring the OpenHands stack back up after the sandbox restarts, and repair
# whatever the restart broke. Idempotent and quiet: safe to call from a shell
# hook, from the repo's .openhands/setup.sh, from an agent, or by hand.
#
#   ./boot.sh            start if down, wait until healthy
#   ./boot.sh --from-hook  same, but silent and only if the port is not answering
set -u
cd "$(dirname "$0")"
ROOT="$(pwd)"
PORT="${OH_PORT:-12000}"
LOG_DIR="$ROOT/logs"
LOG="$LOG_DIR/boot.log"
mkdir -p "$LOG_DIR"

# The sandbox has an ephemeral $HOME, so a shell hook has to be reinstalled on
# every boot; the persisted copy of this script is the only thing we can rely on.
install_shell_hooks() {
  local line="[ -x $ROOT/boot.sh ] && ! curl -sf -m 1 -o /dev/null http://127.0.0.1:$PORT/ && setsid $ROOT/boot.sh >/dev/null 2>&1 </dev/null"
  for rc in "$HOME/.bashrc" "$HOME/.profile"; do
    [ -f "$rc" ] || continue
    grep -qF "$ROOT/boot.sh" "$rc" 2>/dev/null || echo "$line" >>"$rc"
  done
  if [ -w /etc/profile.d ] 2>/dev/null || sudo -n [ -w /etc/profile.d ] 2>/dev/null; then
    local target=/etc/profile.d/zz-openhands-stack.sh
    echo "$line" | sudo -n tee "$target" >/dev/null 2>&1 || echo "$line" >"$target" 2>/dev/null
  fi
}

if [ "${1:-}" = '--from-hook' ] && curl -sf -m 1 -o /dev/null "http://127.0.0.1:$PORT/"; then
  exit 0
fi

say() { printf '%s boot: %s\n' "$(date -Is)" "$*" >>"$LOG"; }
say "invoked ($*)"

. "$ROOT/lib.sh"

if ensure_venv "$ROOT"; then
  say 'venv ok'
else
  say 'venv repair failed'
  exit 1
fi

# A sandbox restart also kills the per-sandbox LLM key, and every conversation
# then fails with an auth error rather than a clear message.
"$ROOT/.venv/bin/python" "$ROOT/refresh_llm.py" >>"$LOG" 2>&1

"$ROOT/supervise.sh" start >>"$LOG" 2>&1
install_shell_hooks

for i in $(seq 1 90); do
  if curl -sf -m 2 -o /dev/null "http://127.0.0.1:$PORT/"; then
    say "healthy after ${i}s"
    exit 0
  fi
  sleep 1
done

say 'still unhealthy after 90s'
exit 1
