"""Give every conversation the reach this container can offer.

Three things are set up here, all idempotent, all safe to run on every start:

* ``expose`` — a one-word way for the agent (or a person in the shell) to publish
  a server it started, so preview.py can mount it on the public port.
* skills in ``~/.openhands/skills`` — playbooks the agent loads when a task
  touches hosting, browser checks or shipping a change.
* settings — the MCP servers (web fetch, sequential thinking, memory, time) and
  a short suffix that tells the agent what the container can do.
"""

from __future__ import annotations

import json
import os
import shutil
import subprocess
import sys
import urllib.error
import urllib.request
from pathlib import Path

APP_SERVER = os.getenv('OH_APP_SERVER', 'http://127.0.0.1:12003')
PREVIEW_API = f'http://127.0.0.1:{os.getenv("OH_PREVIEW_PORT", "12001")}'
HOME = Path(os.getenv('HOME', '/home/openhands'))
SKILLS = HOME / '.openhands' / 'skills'

MCP_SERVERS = {
    'fetch': {'command': 'uvx', 'args': ['mcp-server-fetch']},
    'time': {'command': 'uvx', 'args': ['mcp-server-time']},
    'sequential_thinking': {
        'command': 'npx',
        'args': ['-y', '@modelcontextprotocol/server-sequential-thinking'],
    },
    'memory': {
        'command': 'npx',
        'args': ['-y', '@modelcontextprotocol/server-memory'],
        'env': {'MEMORY_FILE_PATH': str(HOME / '.openhands' / 'memory-graph.json')},
    },
}

SUFFIX = """\
This container is also the deploy target, not just a scratch box.
- Start long-lived servers detached (`nohup <cmd> >/tmp/<name>.log 2>&1 &`), bind
  127.0.0.1 or 0.0.0.0, and pick a port in 3000-9999; 12000-12003 belong to the
  harness. Check the log, then `curl -sS localhost:<port>/` before saying it works.
- `expose <port>` publishes that server at the public preview URL the operator
  watches; `expose --list` shows every server running in this container. A change
  nobody can open is not finished.
- Full apps are welcome: node/express/vite/next, python/flask/django/fastapi,
  websockets, databases (sqlite ships with python, postgres via `apt-get`).
- MCP tools are attached: `fetch` turns a URL into markdown, `sequential_thinking`
  for hard plans, `memory` keeps facts across runs, `time` answers clock questions.
"""

VOICE = """\
You are talking to a person in a chat window, not writing a log.
- Open with one or two sentences in plain words: what you understood the ask to
  be, and the first thing you are about to do. No heading, no bullet list yet.
- After a batch of tool calls, say in one sentence what came back and what is
  next. A person should be able to follow the run without reading terminal output.
- Ask a short question instead of guessing when the ambiguity would waste the run.
- Finish with prose, not a checklist dump: what changed, where it lives, what you
  verified with your own eyes, and the preview URL if you published something.
  Say plainly if something is unfinished or untested.
"""

EXPOSE = r'''#!/bin/sh
# expose - publish a server running in this container at the public preview URL.
#   expose 3000        make port 3000 the app at the preview origin
#   expose --list      what is listening right now
#   expose --hide      stop serving anything
set -u
API="${OH_PREVIEW_API:-http://127.0.0.1:12001}"
case "${1:-}" in
  ''|-h|--help)
    echo "usage: expose <port> | expose --list | expose --hide" ;;
  --list)
    curl -fsS "$API/__apps" | jq -r '
      (.foreground // {}) as $f
      | .apps[]
      | (if .port == $f.port then "* " else "  " end)
        + (.port|tostring) + "  " + (.command // "" | .[0:90])' ;;
  --hide)
    curl -fsS -X DELETE "$API/__apps" >/dev/null && echo "nothing is served now" ;;
  *)
    case "$1" in (*[!0-9]*) echo "port must be a number" >&2; exit 2;; esac
    body=$(curl -fsS "$API/__apps/open?port=$1&json=1") || {
      echo "nothing answers on port $1 inside this container" >&2; exit 1; }
    echo "$body" | jq -r '"serving port " + (.port|tostring) + " (" + (.cwd // "?") + ")"' ;;
esac
'''

SKILL_HOST = """\
---
name: host-a-web-app
description: Run a full application in this container and publish it at the public preview URL — express, vite, next, flask, django, fastapi, websockets, cron jobs, anything long-lived.
---

# Host an app here

This container is the server. Nothing needs to be uploaded anywhere: a process
that listens is a deployed app.

1. Build in a workspace directory, install dependencies locally
   (`npm ci` / `pip install -r requirements.txt`), and keep them in the repo so a
   restart does not need the network.
2. Run it detached and log to a file:
   `nohup npm run start >/tmp/app.log 2>&1 &` — never leave a foreground server
   in a tool call, the call dies with it.
3. Bind `0.0.0.0` (or 127.0.0.1) and a port in 3000-9999. Ports 12000-12003 are
   the harness itself.
4. Confirm with `curl -sS localhost:<port>/ | head`; read `/tmp/app.log` when the
   page is blank. A 500 in the log explains more than a screenshot.
5. `expose <port>` publishes it. The operator sees it immediately, with
   websockets and absolute asset paths intact because the app is mounted at the
   root of its own origin.
6. Health, restart and teardown are yours: `ps`, `kill <pid>`, and a
   `start.sh`-style script in the repo beat a hand-typed command.

Common traps: dev servers default to localhost-only (pass `--host 0.0.0.0`),
vite/next need the build step before `start`, and a server that dies at boot
looks identical to one that was never started — always check the log.
"""

SKILL_SHIP = """\
---
name: ship-a-feature
description: Plan, build, test and commit a change in an unfamiliar repository without guessing — read the project's own conventions, keep the diff small, verify with its checks.
---

# Ship a change

1. Read before writing: the README, the test command, and two or three nearby
   files. Match the conventions you find instead of importing your own.
2. Say what "done" means in one sentence, then the smallest diff that gets there.
   Unrelated cleanups belong in another commit.
3. Reproduce first when fixing a bug: a failing test or a command that shows the
   wrong output. Fix the cause, not the symptom.
4. Run the project's checks (`npm run build`, `pytest`, `cargo test`, `ruff`,
   whatever it uses). Type errors and lint failures count — a change is not done
   while they are red.
5. Commit with a message that explains why, not what. Never commit node_modules,
   build output, secrets or logs.
6. Report honestly: what works, what is unverified, what you could not run.
"""

SKILL_BROWSER = """\
---
name: check-in-a-browser
description: Verify a web UI the way a user sees it — drive chromium with playwright, read console errors, take screenshots, then fix what the browser shows rather than what the code suggests.
---

# Check it in a browser

A curled HTML string is not a working page. When a task changes a UI:

1. Start the server and `expose` it, so the operator can look too.
2. Drive a real browser: `python -m playwright` (install with
   `pip install playwright && playwright install chromium`) or
   `node -e` with `playwright` — navigate, wait for network idle.
3. Collect `console` messages and page errors; a React crash is a console
   exception, not a visible symptom.
4. Screenshot at 1440px and 390px wide. Overflow, clipped labels and invisible
   buttons only show up at a second width.
5. Click the primary path: submit the form, open the modal, follow the link.
   Then fix the first error in the console, not the prettiest one.
"""

SKILLS_FILES = {
    'host-a-web-app': SKILL_HOST,
    'ship-a-feature': SKILL_SHIP,
    'check-in-a-browser': SKILL_BROWSER,
}


def _post(path: str, payload: dict) -> dict:
    request = urllib.request.Request(
        f'{APP_SERVER}{path}',
        data=json.dumps(payload).encode(),
        headers={'Content-Type': 'application/json'},
        method='POST',
    )
    with urllib.request.urlopen(request, timeout=30) as response:
        return json.loads(response.read() or b'{}')


def _get(path: str) -> dict:
    with urllib.request.urlopen(f'{APP_SERVER}{path}', timeout=30) as response:
        return json.loads(response.read())


def install_expose() -> str:
    """Put ``expose`` on the sandbox PATH (the sandbox inherits start.sh's PATH)."""
    target = Path('/usr/local/bin/expose')
    try:
        if target.exists() and target.read_text() == EXPOSE:
            return f'ok: {target}'
        staging = Path('/tmp/expose.stage')
        staging.write_text(EXPOSE)
        staging.chmod(0o755)
        done = subprocess.run(
            ['sudo', '-n', 'install', '-m', '755', str(staging), str(target)],
            capture_output=True, text=True,
        )
        if done.returncode == 0:
            return f'wrote: {target}'
    except OSError:
        pass
    fallback = Path.home() / '.local' / 'bin' / 'expose'
    fallback.parent.mkdir(parents=True, exist_ok=True)
    fallback.write_text(EXPOSE)
    fallback.chmod(0o755)
    return f'wrote: {fallback} (not on the default PATH)'


def install_skills() -> list[str]:
    done = []
    for name, body in SKILLS_FILES.items():
        folder = SKILLS / name
        target = folder / 'SKILL.md'
        if target.exists() and target.read_text() == body:
            done.append(f'ok: {name}')
            continue
        folder.mkdir(parents=True, exist_ok=True)
        target.write_text(body)
        done.append(f'wrote: {name}')
    return done


def patch_settings() -> str:
    try:
        current = _get('/api/v1/settings')['agent_settings']
    except (urllib.error.URLError, KeyError, ValueError) as exc:
        return f'skipped: settings not reachable ({exc})'
    context = current.get('agent_context') or {}
    servers = current.get('mcp_config') or {}
    if (
        servers.get('fetch', {}).get('command') == 'uvx'
        and servers.get('memory')
        and context.get('system_message_suffix') == SUFFIX + '\n' + VOICE
        and context.get('load_user_skills')
    ):
        return 'ok: settings already carry the capability pack'
    _post('/api/v1/settings', {'agent_settings_diff': {
        'mcp_config': MCP_SERVERS,
        'agent_context': {'load_user_skills': True, 'system_message_suffix': SUFFIX + '\n' + VOICE},
    }})
    return 'patched: mcp servers + system suffix + user skills'


def main() -> int:
    print('capabilities:', install_expose())
    for line in install_skills():
        print('  skill', line)
    for attempt in range(20):
        try:
            print('capabilities:', patch_settings())
            break
        except (urllib.error.URLError, TimeoutError):
            if attempt == 19:
                print('capabilities: gave up waiting for the app server')
                return 1
            import time

            time.sleep(3)
    if '--tools' in sys.argv:
        for tool in ('ripgrep', 'fd-find'):
            if shutil.which(tool.split('-')[0]):
                continue
            subprocess.run(['sudo', '-n', 'apt-get', 'install', '-y', tool], check=False)
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
