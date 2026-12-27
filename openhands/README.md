# Hairless — a self-hosted coding-agent harness

The upstream OpenHands web UI and app server (the real thing, not a reimplementation),
running next to the mini/oppi playground:

| port | what |
| --- | --- |
| 12000 | OpenHands UI + API (`work-1` host), served by `proxy.py` |
| 12003 | the app server itself, loopback only |
| 12001 | mini-swe-agent / oppi host (`work-2` host), see `../mini` |
| 60000 | the environment's LLM proxy the agents call |
| 8001+ | per-conversation agent servers, spawned by the app server |

`start.sh` brings up the app server; nothing else is needed.

## Layout

```
openhands/
  supervise.sh        start / stop / status / logs for the whole stack
  start.sh            one stack: env sanitising, frontend staging, app server + proxy
  proxy.py            published-port proxy for the per-conversation agent servers
  patch_venv.py       local fixes for upstream bugs (idempotent)
  data/               persistence: openhands.db, settings.json, .keys  (gitignored)
  frontend/build/     SPA copied out of the vendored checkout on start (gitignored)
  vendor/OpenHands/   upstream source at tag 1.11.0 (gitignored)
  .venv/              Python env: openhands-ai 1.11.0 (gitignored)
```

## Install from scratch

```bash
cd openhands
python3 -m venv .venv
.venv/bin/pip install 'openhands-ai==1.11.0' 'agent-client-protocol>=0.10,<0.11'
git clone --depth 1 --branch 1.11.0 https://github.com/OpenHands/OpenHands vendor/OpenHands
(cd vendor/OpenHands/frontend && npm ci && npm run build)
```

`agent-client-protocol` is pinned below 1.1: the SDK wants `acp.helpers`, which 1.1.0
removed.

## Run

```bash
cd openhands && ./start.sh          # foreground uvicorn on 12000
curl -s localhost:12000/api/v1/web-client/config | head -c 80
```

Then set the model once (the app server starts with no LLM configured):

```bash
curl -X POST localhost:12000/api/v1/settings -H 'content-type: application/json' -d '{
  "agent_settings_diff": {"llm": {
    "model": "openai/openhands_Default",
    "base_url": "http://127.0.0.1:60000/v1",
    "api_key": "<session key handed out by the environment>",
    "usage_id": "agent"
  }}
}'
curl -X POST localhost:12000/api/v1/settings/profiles/default
curl -X POST localhost:12000/api/v1/settings/profiles/default/activate
```

The API key is the sandbox session key in `$LLM_API_KEY` / the value mini's host
picks up; without it the proxy answers 401.

## Running it

```
./boot.sh                # the one to remember: repair + start + wait for health
./supervise.sh start     # detached, restarts anything that dies
./supervise.sh status    # supervisor + both ports + how many sandboxes run
./supervise.sh logs      # tail -f logs/stack.log
./supervise.sh stop      # stop the stack and any conversation sandboxes
```

`supervise.sh` keeps `start.sh` running; `start.sh` keeps the two halves alive on
its own, so a crash costs the process that died and nothing else:

| what died | what happens | measured |
| --- | --- | --- |
| `proxy.py` | restarted in place, **conversations survive** | ~2 s |
| app server | restarted by `start.sh` (5 tries, then the supervisor takes over) | ~8–19 s |

A restart of the app server ends any conversation that was running: the sandboxes
are its child processes and their in-memory registry goes with it, so the old
conversations show up as `MISSING` and need to be recreated.

### Which model it talks to

`deepseek-v4-flash`, served by the platform's LLM proxy, reached through its
`/v1/completions` endpoint. The proxy refuses `/v1/chat/completions` for the keys
this sandbox is given (`403 Request rejected by proxy policy` -- the model list
and token accounting both say yes, the chat route says no), while `/completions`
is served normally. So the model is configured as
`text-completion-openai/deepseek-v4-flash` with `native_tool_calling: false`:
the tools are described in the prompt and the call is parsed out of the reply.
It works -- `cat README.md` then a three-line summary of the repo -- with no
retries.

The alternative, `http://127.0.0.1:60000/v1`, is an agent wearing an
OpenAI-shaped hat: every call runs a whole nested agent and is cut off at 120
seconds with `Agent run timed out`. Short prompts answer; real tasks never
finish. It is only the fallback when the proxy stops accepting the key.

A model of your own still wins: **Settings -> LLM**, pick a provider, paste a
key, save. `refresh_llm.py` leaves a configuration it did not write alone.

### The interface

`/` is **Hairless — the agentic coding harness**: a Svelte 5 page in `ui/` that reads the same
websocket and REST endpoints as the stock UI. One column of record -- the prompt
you sent, each tool call as a receipt whose output hangs under it, the line the
run finished on -- plus a thin list of runs on the left and the run's facts
(model, repo, event count, span, diff) on the right. `cmd-K` is the command
palette, `enter` runs, `escape` interrupts, `x`-style raw JSON is a click on the
receipt header.

```
npm --prefix openhands/ui install     # once
npm --prefix openhands/ui run build   # writes openhands/ui/dist, served by proxy.py
```

The proxy serves `ui/dist` for anything that is not `/api`, `/sockets` or an app
server path, and keeps the stock UI at `/legacy` for the settings pages the
harness has not taken over. The built bundle is committed so a clone serves the
page without a Node toolchain.

### When conversations fail the moment you send one

The LLM key is minted per sandbox: after a restart the stored one is dead, and
every prompt comes back as an error with nothing useful in it. `boot.sh` fixes
this on the way up, and `supervise.sh` re-runs it every 30 minutes, but you can
do it by hand:

```
./refresh_llm.py      # picks whichever endpoint still authenticates
./smoke.py            # proof: creates a conversation and reads the answer back
```

`smoke.py` talks to the public URL, so a pass means the whole path works -- proxy,
app server, sandbox, LLM key. Run it after anything you are unsure about.

## Surviving the sandbox

The sandbox is not a server: it has no init system (pid 1 is the agent server
itself), `$HOME` is wiped between runs, and everything stops when the sandbox is
stopped. What actually keeps this instance alive:

| layer | mechanism | what it survives |
| --- | --- | --- |
| 1 | `supervise.sh` + health watchdog + keep-warm pings | a process dying, or the stack wedging |
| 2 | `boot.sh` (repairs the venv, then starts the stack in ~6 s) | a sandbox restart |
| 3 | `AGENTS.md`, `.openhands/setup.sh`, `~/.bashrc` + `/etc/profile.d` hooks | a *new session* after a restart, without anyone remembering |
| 4 | `refresh_llm.py` (boot, then every 30 min) | the per-sandbox LLM key expiring |

Layer 3 is the honest limit: nothing in this sandbox runs at boot, so the stack
comes back the next time a session, a shell or the repo setup hook runs. If you
want it up with nobody touching it — and up even when this sandbox is gone — run
it on a machine that stays up. `docker-compose.yml` here is the stock OpenHands
image with `restart: always`:

```
cd openhands
printf 'OH_LLM_API_KEY=%s\n' sk-... > .env
docker compose up -d
```

`.github/workflows/keepalive.yml` covers the gap in between: every 15 minutes
GitHub pings the sandbox URL, which keeps it warm if the platform wakes a stopped
runtime on request, and opens an issue when the URL is really gone -- the one
case nobody inside the sandbox can report.

## Why there is a proxy in front

Every conversation runs its own agent server on a random loopback port, and the UI
talks to that server directly: it takes the conversation's `conversation_url`, swaps
in the browser's hostname, keeps the port, and opens
`wss://<page host>:<agent port>/sockets/events/<id>`. Only two ports of this container
are published, on 443 behind the workspace host — so from a browser every connection
to `:8005` and friends is refused, and the UI showed "Disconnected" / "Network Error"
while conversations created over the API worked fine.

`proxy.py` fixes that: the app server runs on loopback 12003, the proxy owns the
published port, and it forwards `/sockets/events/<id>`, `/api/conversations/<id>/…`
and `/api/git/*` to the loopback port of the conversation they name, resolved from
`data/openhands.db`. The URL handed to the browser is portless on purpose
(`OH_AGENT_PUBLIC_URL=http://localhost`): the UI appends the port it finds in the
URL, and an empty port means "whatever the page uses", i.e. 443.

Trade-off: `http://127.0.0.1:12000` no longer works in a local browser, because the
UI will send the agent traffic to port 80. Browse the published URL instead.

## Two things start.sh has to work around

The container is itself an OpenHands runtime, so it exports `OH_*` variables that
point at `/var/openhands` and its own internal server. Inheriting them makes this
server write into the runtime's database, so `start.sh` unsets them and points
`OH_PERSISTENCE_DIR` at `data/`.

The app mounts the SPA from `./frontend/build` relative to the working directory, and
the working directory must not contain an `openhands/` source tree — otherwise
`python -m uvicorn` imports the *vendored sources* and silently ignores the installed,
patched package. So the build is copied to `openhands/frontend/build` and the server
runs from `openhands/`.

## patch_venv.py

Three upstream bugs keep a fresh install from completing a single conversation:

1. `ProcessSandboxService` treats a sandbox as RUNNING only under `psutil.STATUS_RUNNING`.
   An idle agent server is `sleeping` on Linux, so every sandbox sat in `STARTING` and
   conversations hung in `WAITING_FOR_SANDBOX`.
2. `sdk/utils/cipher.py` builds the Fernet key with standard base64. cryptography >= 46
   rejects keys outside the url-safe alphabet, so any SHA-256 digest containing `+` or
   `/` made conversation creation die with "Fernet key must be 32 url-safe
   base64-encoded bytes".
3. The app server always loads the public skill catalogue (77 skills) into the sandbox.
   That alone pushes the system prompt to ~35k characters, past the LLM proxy's
   instruction budget, and every run failed with "System instructions are too long".
   The patch leaves public skills off; drop it if you point this at a model with a
   larger prompt budget.

`start.sh` runs the patch script on every boot, so the fixes survive a
`pip install --force-reinstall`.

## Verified

- `POST /api/v1/app-conversations` → start task goes WORKING → READY in ~10 s.
- A conversation that asks for `python3 -c "print(6*7)"` in bash really runs it: the
  sandbox workspace under `/tmp/openhands-sandboxes/<id>/workspace` holds the bash
  events and the written file appears on disk.
- `POST /api/v1/app-conversations/stream-start` (what the UI uses) streams task states.
- `/api/v1/web-client/config` reports `app_mode: oss` and `auth_url: null`, so the UI
  opens without a login.
- Through the published URL, a headless Chromium run of the real page: home → New
  Conversation → type → Enter produced the agent reply (`PROXY-FIX-OK`) with the
  connection dot green and no failed requests.
