# swe agent host

A small, self-hosted web service for two coding agents, selectable per run:

- **mini-swe-agent** 3.1.0 — Python, bash-block actions, LiteLLM
  ([repo](https://github.com/SWE-agent/mini-swe-agent))
- **oppi** 0.1.0 — Pi 1.2.0 plus the oppi extension, native tool calls
  ([repo](https://github.com/huggingface/oppi), see `../oppi/README.md`)

Open one page, paste a task, and watch the agent reason, run commands and leave a
full trajectory. Every task gets its own workspace and its own event log, whichever
engine runs it.

```
┌────────────┐   POST /api/runs    ┌──────────────┐   subprocess   ┌────────────────┐
│  browser   │ ──────────────────▶ │  host.py     │ ─────────────▶ │ runner.py      │
│  ui/       │ ◀────────────────── │  (stdlib)    │ ◀───────────── │ mini-swe-agent │
└────────────┘  events?after=N     └──────────────┘  events.jsonl  └────────────────┘
```

The host listens on both exposed workspace ports, so either WORKER host works:

- **https://work-1-rhgbjllryhisvrsc.prod-runtime.all-hands.dev** (port 12000, `WORKER_1`)
- **https://work-2-rhgbjllryhisvrsc.prod-runtime.all-hands.dev** (port 12001, `WORKER_2`)

## Layout

```
mini/
  host.py           HTTP server, REST API, run manager
  runner.py         drives one mini-swe-agent run, writes events.jsonl
  ui/index.html     single-page UI (no build step)
  vendor/mini-swe-agent/   pinned upstream checkout (gitignored)
  .venv/            Python environment (gitignored)
  runs/<id>/        task.txt, model.yaml, events.jsonl, traj.json, workspace/, initial/
                    (oppi runs add pi-agent/, output/, forwarder.log)
```

## Install

```bash
cd mini
uv venv .venv --python 3.13
uv pip install --python .venv/bin/python -e vendor/mini-swe-agent
```

`vendor/mini-swe-agent` is a clone of `https://github.com/SWE-agent/mini-swe-agent`.
To refresh it:

```bash
rm -rf vendor/mini-swe-agent
git clone --depth 1 https://github.com/SWE-agent/mini-swe-agent vendor/mini-swe-agent
rm -rf vendor/mini-swe-agent/.git
```

## Run

```bash
python host.py                       # 0.0.0.0:12000 and 0.0.0.0:12001
MINI_PORT=12000 python host.py        # single port
MINI_PORTS=12000,12001 ./start.sh     # detached, logs to host.log
```

Open `http://<work-1-host>/`. The runs are stored under `runs/` and survive restarts.

## Model configuration

The server resolves a model once at startup and uses it for every run unless the
request overrides it.

| Variable | Default | Meaning |
| --- | --- | --- |
| `MINI_MODEL` | `openai/deepseek-v4.1-flash` | LiteLLM model name (`provider/model`) |
| `MINI_API_BASE` | managed proxy (`…/v1`) | OpenAI-compatible base URL |
| `MINI_API_KEY` | auto-refreshed | Key for that endpoint |
| `MINI_MODE` | `response` | `response`, `tool` or `text` |
| `MINI_AUTH_HEADER` | `X-Session-API-Key` | Extra header sent only to the local gateway |
| `MINI_HOST_TOKEN` | empty | Require `X-Mini-Token` / `?token=` on every request |

Out of the box the host asks the workspace for a short-lived key for the managed
LiteLLM proxy (`https://llm-proxy.app.all-hands.dev/v1`) and uses the OpenAI
**Responses** API with `deepseek-v4.1-flash`, which supports tool calls. The key
is refreshed at startup and before every run; it is written only to
`runs/<id>/model.yaml` (mode `0600`) and never returned by the API.

Fallbacks, in order:

1. `MINI_*` environment variables (or form fields) — any OpenAI-compatible
   endpoint, with `response`, `tool` or `text` parsing.
2. The managed proxy when a session key can be obtained.
3. The local OpenHands gateway `http://127.0.0.1:60000/v1` in `text` mode.

To use a normal provider, put the key in the form (it is written only to
`runs/<id>/model.yaml`, mode `0600`, and never returned by the API) or export it:

```bash
MINI_MODEL=openai/gpt-4.1-mini \
MINI_API_BASE=https://api.openai.com/v1 \
MINI_API_KEY=sk-... \
MINI_MODE=tool \
python host.py
```

Any LiteLLM provider works (`anthropic/...`, `deepseek/...`, `gemini/...`,
`openrouter/...`); only the OpenAI-compatible `api_base`/key path is wired here.

## API

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | readiness, sandbox mode, whether a key is configured |
| `GET` | `/api/defaults` | model name, base URL, mode (never the key) |
| `POST` | `/api/runs` | start a run |
| `GET` | `/api/runs` | list runs |
| `GET` | `/api/runs/{id}` | one run's status |
| `GET` | `/api/runs/{id}/events?after=N` | append-only event log (poll with `after`) |
| `GET` | `/api/runs/{id}/traj` | mini-swe-agent trajectory |
| `GET` | `/api/runs/{id}/workspace` | file list |
| `GET` | `/api/runs/{id}/file?path=` | file contents (falls back to `sudo cat` for sandbox-owned files) |
| `GET` | `/api/runs/{id}/diff` | unified diff of the workspace against the starting files |
| `GET` | `/api/runs/{id}/log` | process stdout/stderr |
| `POST` | `/api/runs/{id}/stop` | terminate the process group |
| `DELETE` | `/api/runs/{id}` | stop and delete the run |

Start a task from the shell:

```bash
curl -s http://127.0.0.1:12001/api/runs \
  -H 'content-type: application/json' \
  -d '{"task":"Fix calc.py so python3 test_calc.py passes",
       "files":{"calc.py":"def add(a,b):\n    return a-b\n",
                "test_calc.py":"from calc import add\nassert add(2,3)==5\n"}}'
```

`POST /api/runs` accepts: `task`, `files`, `model`, `api_base`, `api_key`,
`mode`, `max_steps`, `timeout`, `netns`, `context_window`. `netns` defaults to
`true`; send `"netns": false` to let the agent reach the network.

Per-run cost is read from the gateway's `usage.cost_details` (litellm's own
`usage.cost` is 0 for a proxied Responses call), so the UI and the exit event show
the real spend.

## Isolation

Commands are executed as the unprivileged `miniswe` user inside the run
workspace, with `sudo -n setpriv`. The workspace is owned by `openhands:miniswe`
with group read/write and no world access. Commands also run inside `unshare -n`
by default, so the agent has no egress; the model calls themselves still happen in
the host process. The host probes `sudo -n unshare -n` at startup and only
advertises the netns mode when it works (`MINI_NETNS=on|off|auto`, default
`auto`). Untick **Block network** in the UI for a task that needs to download
something.

If `miniswe` or passwordless sudo is unavailable the host falls back to running
commands directly as the host user; `/api/health` reports `sandbox: none` in that
case. Treat that as a development-only mode: a shell agent can touch anything the
host user can.

Set `MINI_HOST_TOKEN` before exposing the page beyond your own workspace. The
service runs arbitrary shell commands by design.
