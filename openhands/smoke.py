#!/usr/bin/env python
"""End-to-end check through the *public* URL: ask the agent something and read
the answer back over the same route the browser uses.

    ./smoke.py                 # OH_PUBLIC_URL, else work-1 of RUNTIME_URL
    ./smoke.py <url>

Exits non-zero if the conversation errors or the answer never arrives, which is
the fastest way to notice a dead LLM key, a dead sandbox or a broken proxy.
"""

import asyncio
import sys
import time

import aiohttp


def default_base() -> str:
    import os

    if url := os.environ.get("OH_PUBLIC_URL"):
        return url.rstrip("/")
    runtime = os.environ.get("RUNTIME_URL", "")
    if not runtime:
        sys.exit("pass a url, or set OH_PUBLIC_URL / RUNTIME_URL")
    return runtime.replace("://", "://work-1-", 1).rstrip("/")


async def find(http: aiohttp.ClientSession, base: str, cid: str) -> dict:
    async with http.get(f"{base}/api/v1/app-conversations/search?limit=50") as resp:
        items = (await resp.json()).get("items", [])
    return next((i for i in items if i["id"].removeprefix("task-") == cid), {})


async def wait_for_start(http: aiohttp.ClientSession, base: str, task: str) -> dict:
    """A start request comes back as a task; the conversation id appears on it."""
    for _ in range(60):
        async with http.get(f"{base}/api/v1/app-conversations/start-tasks?ids={task}") as resp:
            found = await resp.json() if resp.status == 200 else []
        item = (found or [{}])[0] or {}
        if item.get("app_conversation_id") or item.get("status") in ("ERROR", "error"):
            return item
        await asyncio.sleep(3)
    return item


async def main() -> int:
    base = (sys.argv[1] if len(sys.argv) > 1 else default_base()).rstrip("/")
    marker = f"SMOKE-OK-{int(time.time())}"
    print(f"base: {base}")

    timeout = aiohttp.ClientTimeout(total=300)
    async with aiohttp.ClientSession(timeout=timeout) as http:
        body = {
            "initial_message": {
                "role": "user",
                "content": [{"type": "text", "text": f"Reply with exactly: {marker}"}],
            }
        }
        async with http.post(f"{base}/api/v1/app-conversations", json=body) as resp:
            if resp.status >= 300:
                print(f"create failed: {resp.status} {(await resp.text())[:300]}")
                return 1
            task = (await resp.json())["id"]
        started = await wait_for_start(http, base, task)
        cid = (started.get("app_conversation_id") or "").removeprefix("task-")
        if not cid:
            print(f"start failed: {started.get('status')} {started.get('detail')}")
            return 1
        print(f"conversation: {base}/conversations/{cid}")

        item: dict = {}
        for _ in range(60):
            await asyncio.sleep(5)
            item = await find(http, base, cid)
            if item.get("execution_status") in ("finished", "error"):
                break
        print(f"sandbox: {item.get('sandbox_status')} execution: {item.get('execution_status')}")
        if item.get("execution_status") != "finished":
            return 1

        url = f"{base}/api/conversations/{cid}/events/search?limit=100"
        headers = {"X-Session-API-Key": item.get("session_api_key", "")}
        async with http.get(url, headers=headers) as resp:
            if resp.status != 200:
                print(f"events failed: {resp.status} {(await resp.text())[:200]}")
                return 1
            events = (await resp.json()).get("items", [])

        texts = [
            chunk.get("text", "")
            for event in events
            for chunk in ((event.get("llm_message") or {}).get("content") or [])
        ]
        answer = next((t for t in texts if marker in t), "")
        print(f"answer: {answer.strip()[:60] or '<none>'}")
        if not answer:
            return 1

    print("smoke: ok")
    return 0


if __name__ == "__main__":
    sys.exit(asyncio.run(main()))
