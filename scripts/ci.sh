#!/usr/bin/env bash
# Local CI: build, boot the worker, run both suites, tear it down.
set -uo pipefail

PORT="${PORT:-8788}"
BASE="http://127.0.0.1:${PORT}"
LOG="${TMPDIR:-/tmp}/wowdgits-ci.log"

echo "▸ typecheck"
npx tsc --noEmit || exit 1

echo "▸ build"
npm run build || exit 1

echo "▸ worker on :${PORT}"
npx wrangler pages dev dist --port "${PORT}" --ip 127.0.0.1 > "${LOG}" 2>&1 &
WORKER=$!
trap 'kill ${WORKER} 2>/dev/null' EXIT

for i in $(seq 1 60); do
  if curl -fsS "${BASE}/health" > /dev/null 2>&1; then break; fi
  sleep 1
done

if ! curl -fsS "${BASE}/health" > /dev/null 2>&1; then
  echo "worker never came up; last log lines:"
  tail -20 "${LOG}"
  exit 1
fi

echo "▸ mcp conformance"
node scripts/mcp-check.mjs "${BASE}" || exit 1

echo "▸ smoke"
node scripts/smoke.mjs "${BASE}" "${1:-}" --quiet || exit 1

echo "✓ all suites green"
