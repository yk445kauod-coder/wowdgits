# oppi engine

[oppi](https://github.com/huggingface/oppi) 0.1.0 is Pi 1.2.0 plus one extension
(`vendor/oppi/extension/oppi.ts`) that replaces Pi's four tools and its system prompt.
The host serves it as a second engine next to mini-swe-agent: same URL, same run
layout, same UI timeline.

## Install

```bash
git clone https://github.com/huggingface/oppi.git vendor/oppi
cd vendor/oppi/lock && npm ci --ignore-scripts      # Pi 1.2.0 from the leaderboard lockfile
```

Node 22.19+ is required; the container has Node 24.

## How a run works

```
mini/host.py  ──spawn──▶  oppi/runner.py  ──▶  sudo unshare -n ──▶ oppi (Pi) as miniswe
      ▲                        │                                      │
      │                        │  unix socket                         │ HTTP
      │                        ▼                                      ▼
      └──── events.jsonl ◀──── forwarder.py (holds the key)  ◀── 127.0.0.1:<port> bridge
```

- `runner.py` translates Pi's `--mode json` events into the four event shapes the
  UI renders (`start`, `message` assistant/observation, `error`, `exit`), and records
  token usage in the exit event and `traj.json`.
- The model key never enters the agent process. Pi is pointed at a loopback
  forwarder with a dummy key (`OPPI_API_KEY=loopback-forwarder`); the forwarder holds
  the real key and adds the `Authorization` header.
- With `netns` on (the default), the run gets its own network namespace: no egress and
  no route to the host's localhost APIs. `netns_boot.py` brings `lo` up inside the
  namespace and bridges `127.0.0.1:<port>` to the forwarder's unix socket, then drops
  to the `miniswe` user and execs oppi.
- Pi runs hermetically: `--no-session --no-mcp --no-skills --no-prompt-templates
  --no-context-files --no-extensions --no-approve`, so only the oppi extension and the
  task influence the run.

## Model

The managed all-hands gateway only accepts `POST /v1/responses` (chat completions are
rejected by proxy policy), so `models.json` is generated per run with
`"api": "openai-responses"` and the model id from the host defaults
(`deepseek-v4.1-flash`). Function calling works over that endpoint, which is what Pi's
tools need.

## Run it

Use the Agent selector in the UI, or:

```bash
curl -X POST http://127.0.0.1:12000/api/runs -H 'content-type: application/json' \
  -d '{"engine":"oppi","task":"Fix calc.py so the test passes",
       "files":{"calc.py":"def add(a,b):\n    return a-b\n"}}'
```

`traj.json` keeps every raw Pi event; `forwarder.log` records upstream failures
(empty when the gateway is healthy).
