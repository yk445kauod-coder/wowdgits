# AGENTS.md

## Start here: the OpenHands stack

This repo hosts a self-hosted OpenHands instance under `openhands/` (UI on port
12000, app server on 12003). The sandbox it runs in is **ephemeral**: it is
stopped when idle and restarted from a fresh container, which kills every
process and takes the uv-managed Python under `$HOME` with it.

So, at the start of every session, before anything else:

```bash
openhands/boot.sh          # ~6-20 s, idempotent, no-op when already up
openhands/supervise.sh status
```

`boot.sh` repairs the venv if the interpreter vanished, starts the stack if it is
down, and waits for health. It is safe to run when everything is already fine.

If the UI is broken rather than down, see `openhands/README.md` first — the
public port serves a proxy (`openhands/proxy.py`) that rewrites each conversation's
agent-server URL to the public host; that is where public-UI bugs live.

## Layout

- Vite + React + TypeScript site (`src/`, `scripts/`, deployed to wowdgits.pages.dev).
- `mini/` — mini-swe-agent / oppi host.
- `openhands/` — self-hosted OpenHands, see `openhands/README.md`.
