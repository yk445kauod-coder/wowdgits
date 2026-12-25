#!/usr/bin/env python
"""Point the stack at an LLM endpoint that actually authenticates right now.

A sandbox restart mints new keys, so both the stored key and the model the
endpoint serves go stale, and every conversation then fails with an auth error
instead of anything readable. boot.sh runs this first; supervise.sh re-runs it
periodically.

Two endpoints exist in this sandbox:
  1. the local proxy (SESSION_API_KEY, model openhands_Default) -- cheap,
  2. the managed proxy the OH_LLM_API_KEY_REFRESH_* env points at -- egress.

    ./refresh_llm.py        # quiet on success
"""

import json
import os
import sys
import urllib.request
from pathlib import Path

SETTINGS = Path(__file__).with_name("data") / "settings.json"
LOCAL_BASE = "http://127.0.0.1:60000/v1"
LOCAL_MODEL = "openai/openhands_Default"


def pid1_env() -> dict[str, str]:
    raw = open("/proc/1/environ", "rb").read().decode("utf-8", "replace").split("\0")
    return dict(line.split("=", 1) for line in raw if "=" in line)


def session_key() -> str:
    for source in (os.environ, pid1_env()):
        if value := source.get("SESSION_API_KEY"):
            return value
    return ""


def get(url: str, headers: dict[str, str]) -> tuple[int, str]:
    request = urllib.request.Request(url, headers=headers)
    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            return response.status, response.read().decode("utf-8", "replace")
    except Exception as exc:  # a 401 and a dead endpoint mean the same thing here
        return 0, str(exc)


def models(base_url: str, key: str) -> list[str]:
    status, body = get(f"{base_url.rstrip('/')}/models", {"Authorization": f"Bearer {key}"})
    if status != 200:
        return []
    try:
        return [m["id"] for m in json.loads(body).get("data", [])]
    except Exception:
        return []


def candidates() -> list[tuple[str, str, str]]:
    """(base_url, api_key, model) options, most preferred first."""
    found: list[tuple[str, str, str]] = []
    key = session_key()
    if not key:
        return found

    found.append((LOCAL_BASE, key, LOCAL_MODEL))

    url = os.environ.get("OH_LLM_API_KEY_REFRESH_URL", "")
    if url:
        status, body = get(url, {"X-Session-API-Key": key, "Accept": "application/json"})
        if status == 200:
            managed = body.strip()
            if managed.startswith("{"):
                managed = json.loads(managed).get("api_key", "")
            base = os.environ.get("OH_LLM_API_KEY_REFRESH_BASE_URLS", "").split(",")[0].strip()
            if managed.startswith("sk-") and base:
                base = base.rstrip("/") + "/v1"
                served = models(base, managed)
                if served:
                    found.append((base, managed, f"openai/{served[0]}"))
    return found


def main() -> int:
    if not SETTINGS.exists():
        print(f"{SETTINGS} does not exist yet; nothing to update", file=sys.stderr)
        return 0

    for base, key, model in candidates():
        if not models(base, key):
            continue
        settings = json.loads(SETTINGS.read_text())
        llm = settings.setdefault("agent_settings", {}).setdefault("llm", {})
        if (llm.get("api_key"), llm.get("base_url"), llm.get("model")) == (key, base, model):
            return 0
        llm.update(api_key=key, base_url=base, model=model)
        SETTINGS.write_text(json.dumps(settings, indent=2))
        print(f"stored a working llm key ({base}, {model})")
        return 0

    print("no llm endpoint accepted the available keys", file=sys.stderr)
    return 1


if __name__ == "__main__":
    sys.exit(main())
