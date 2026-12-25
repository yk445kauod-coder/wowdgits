#!/usr/bin/env python
"""Point the stack at an LLM endpoint that actually authenticates right now.

A sandbox restart mints new keys, so both the stored key and the model the
endpoint serves go stale, and every conversation then fails with an auth error
instead of anything readable. boot.sh runs this first; supervise.sh re-runs it
periodically.

Two endpoints exist in this sandbox:
  1. the managed proxy the OH_LLM_API_KEY_REFRESH_* env points at -- a real
     model, but its keys are often denied by policy,
  2. the local proxy on :60000 -- an agent wearing an OpenAI-shaped hat. Short
     prompts come back in seconds; anything real is cut off at its 120 s limit,
     so it is only the fallback.

A key chosen by hand in the UI wins over both: the point of this script is to
keep the stack from breaking on its own, not to overrule its owner.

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


def merged_env() -> dict[str, str]:
    return {**pid1_env(), **os.environ}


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


def chat_ok(base_url: str, key: str, model: str) -> bool:
    """A model list proves nothing: the proxy answers it and still denies chat."""
    body = json.dumps(
        {"model": model.split("/", 1)[-1], "messages": [{"role": "user", "content": "hi"}], "max_tokens": 8}
    ).encode()
    request = urllib.request.Request(
        f"{base_url.rstrip('/')}/chat/completions",
        data=body,
        headers={"Content-Type": "application/json", "Authorization": f"Bearer {key}"},
    )
    try:
        with urllib.request.urlopen(request, timeout=60) as response:
            return response.status == 200
    except Exception:
        return False


def candidates() -> list[tuple[str, str, str]]:
    """(base_url, api_key, model) options, most preferred first."""
    found: list[tuple[str, str, str]] = []
    key = session_key()
    if not key:
        return found

    env = merged_env()
    url = env.get("OH_LLM_API_KEY_REFRESH_URL", "")
    if url:
        status, body = get(url, {"X-Session-API-Key": key, "Accept": "application/json"})
        if status == 200:
            managed = body.strip()
            if managed.startswith("{"):
                managed = json.loads(managed).get("api_key", "")
            base = env.get("OH_LLM_API_KEY_REFRESH_BASE_URLS", "").split(",")[0].strip()
            if managed.startswith("sk-") and base:
                base = base.rstrip("/") + "/v1"
                for served in models(base, managed):
                    found.append((base, managed, f"openai/{served}"))

    found.append((LOCAL_BASE, key, LOCAL_MODEL))
    return found


def ours(llm: dict) -> bool:
    base = (llm.get("base_url") or "").rstrip("/")
    if base == LOCAL_BASE:
        return True
    known = merged_env().get("OH_LLM_API_KEY_REFRESH_BASE_URLS", "")
    return bool(base) and base.startswith(tuple(b.strip().rstrip("/") for b in known.split(",") if b.strip()))


def main() -> int:
    if not SETTINGS.exists():
        print(f"{SETTINGS} does not exist yet; nothing to update", file=sys.stderr)
        return 0

    settings = json.loads(SETTINGS.read_text())
    stored = settings.get("agent_settings", {}).get("llm", {})
    if stored.get("api_key") and not ours(stored):
        return 0  # a human picked this model; leave it alone

    for base, key, model in candidates():
        if not chat_ok(base, key, model):
            continue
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
