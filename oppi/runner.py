#!/usr/bin/env python3
"""Drive one oppi (`pi` + the oppi extension) run and stream compact JSONL events.

Invoked as a subprocess by mini/host.py for `"engine": "oppi"` runs. Pi speaks
`--mode json`, which is chatty internal events; this module translates them into
the four event shapes the host UI already renders (start / message / error / exit).

Sandboxing notes:
- the agent runs as the unprivileged `miniswe` user inside the run workspace;
- by default it also gets its own network namespace, so it has no egress and cannot
  reach the host's localhost APIs;
- the model key never enters the agent process: Pi is pointed at a loopback
  forwarder that holds the key and adds the Authorization header itself.
"""

import argparse
import json
import os
import pwd
import queue
import signal
import socket
import subprocess
import sys
import threading
import time
from pathlib import Path

import forwarder

HERE = Path(__file__).resolve().parent
OPPI_BIN = HERE / "vendor" / "oppi" / "bin" / "oppi"
NETNS_BOOT = HERE / "netns_boot.py"

PI_PASSTHROUGH_FLAGS = [
    "--no-session",
    "--no-mcp",
    "--no-skills",
    "--no-prompt-templates",
    "--no-context-files",
    "--no-extensions",
    "--no-approve",
]


def compact_text(blocks) -> str:
    parts = []
    for block in blocks or []:
        if isinstance(block, dict) and block.get("type") == "text":
            parts.append(block.get("text") or "")
    return "\n".join(part for part in parts if part).strip()


def action_summary(name: str, args: dict) -> str:
    """One line the UI can show in place of the tool call, in the shape of a shell command."""
    args = args or {}
    if name == "bash":
        return args.get("command") or "(bash)"
    if name in ("read", "write"):
        return f"{name} {args.get('path') or ''}".strip()
    if name == "edit":
        return f"edit {args.get('path') or ''} ({len(args.get('edits') or [])} edit(s))".strip()
    return f"{name} {json.dumps(args, ensure_ascii=False)[:160]}"


def translate(event: dict, state: dict) -> list[dict]:
    """Pi event -> compact events. Returns 0..n events to append."""
    kind = event.get("type")
    if kind == "message_end":
        message = event.get("message") or {}
        role = message.get("role")
        if role == "assistant":
            usage = message.get("usage") or {}
            state["api_calls"] += 1
            state["tokens_in"] += int(usage.get("input") or 0)
            state["tokens_out"] += int(usage.get("output") or 0)
            text = compact_text(message.get("content"))
            if text:
                state["submission"] = text
            actions = [
                {"command": action_summary(block.get("name"), block.get("arguments"))}
                for block in message.get("content") or []
                if isinstance(block, dict) and block.get("type") == "toolCall"
            ]
            if not text and not actions:
                return []
            return [{"type": "message", "message": {"role": "assistant", "content": text, "actions": actions}}]
        if role == "toolResult":
            details = message.get("details") or {}
            return [{
                "type": "message",
                "message": {
                    "role": "observation",
                    "content": compact_text(message.get("content")),
                    "returncode": details.get("exitCode") if isinstance(details, dict) else None,
                    "tool": message.get("toolName"),
                },
            }]
        return []
    if kind == "error":
        return [{"type": "error", "error": str(event.get("error") or event)[:4000]}]
    return []


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--rundir", required=True)
    parser.add_argument("--workspace", required=True)
    parser.add_argument("--task-file", required=True)
    parser.add_argument("--events", required=True)
    parser.add_argument("--traj", required=True)
    parser.add_argument("--model", required=True)
    parser.add_argument("--base-url", required=True)
    parser.add_argument("--api-key", default="")
    parser.add_argument("--sandbox-user", default="")
    parser.add_argument("--sandbox-net", action="store_true")
    parser.add_argument("--timeout", type=int, default=900)
    args = parser.parse_args()

    rundir, workspace = Path(args.rundir), Path(args.workspace)
    api_key = os.getenv("MINI_RUN_API_KEY") or args.api_key
    if not api_key:
        raise SystemExit("no API key: set MINI_RUN_API_KEY or pass --api-key")
    task = Path(args.task_file).read_text(encoding="utf-8")
    model_id = args.model.split("/", 1)[-1]
    events = open(args.events, "a", encoding="utf-8")

    def emit(event: dict) -> None:
        event.setdefault("ts", time.time())
        events.write(json.dumps(event, ensure_ascii=False) + "\n")
        events.flush()

    state = {"submission": "", "api_calls": 0, "tokens_in": 0, "tokens_out": 0, "raw": []}
    use_netns = bool(args.sandbox_user) and args.sandbox_net

    server = None
    process = None
    exit_status = "Error"
    try:
        if not OPPI_BIN.exists():
            raise RuntimeError(f"oppi is not installed at {OPPI_BIN}; run npm ci in vendor/oppi/lock")

        agent_dir = rundir / "pi-agent"
        output_dir = rundir / "output"
        agent_dir.mkdir(parents=True, exist_ok=True)
        output_dir.mkdir(parents=True, exist_ok=True)
        socket_path = str(rundir / "api.sock")
        port = free_port() if use_netns else 0
        server, bound_port = forwarder.start(
            upstream=args.base_url,
            api_key=api_key,
            unix_path=socket_path if use_netns else "",
            port=port,
            log_path=str(rundir / "forwarder.log"),
        )
        port = bound_port or port
        (agent_dir / "models.json").write_text(json.dumps({
            "$schema": "https://pi.dev/schemas/models.schema.json",
            "providers": {
                "allhands": {
                    "baseUrl": f"http://127.0.0.1:{port}/v1",
                    "api": "openai-responses",
                    "apiKey": "$OPPI_API_KEY",
                    "models": [{
                        "id": model_id,
                        "name": f"{model_id} (all-hands proxy)",
                        "contextWindow": 200000,
                        "maxTokens": 16000,
                        "cost": {"input": 0, "output": 0, "cacheRead": 0, "cacheWrite": 0},
                    }],
                }
            },
        }, indent=2), encoding="utf-8")
        if args.sandbox_user:
            owner = pwd.getpwuid(os.getuid()).pw_name
            for path in (agent_dir, output_dir):
                subprocess.run(["sudo", "-n", "chown", "-R", f"{owner}:miniswe", str(path)],
                               check=True, capture_output=True)
                subprocess.run(["sudo", "-n", "chmod", "-R", "g+rwX,o-rwx", str(path)],
                               check=True, capture_output=True)

        child_env = {
            "HOME": str(workspace),
            "PATH": "/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin",
            "PI_CODING_AGENT_DIR": str(agent_dir),
            "PI_OFFLINE": "1",
            "OPPI_API_KEY": "loopback-forwarder",
            "OPPI_OUTPUT_DIR": str(output_dir),
            "TERM": "dumb",
            "NO_COLOR": "1",
            "CI": "1",
        }
        oppi = ["bash", str(OPPI_BIN), "-p", task, "--model", f"allhands/{model_id}", "--mode", "json",
                *PI_PASSTHROUGH_FLAGS]
        if args.sandbox_user:
            uid, gid = args.sandbox_user.split(":", 1)
            prefix = ["sudo", "-n", "env", *(f"{k}={v}" for k, v in child_env.items())]
            if use_netns:
                command = prefix + ["unshare", "-n", "--", sys.executable, str(NETNS_BOOT),
                                    socket_path, str(port), uid, gid, *oppi]
            else:
                command = prefix + ["setpriv", f"--reuid={uid}", f"--regid={gid}", "--clear-groups", *oppi]
            env = os.environ.copy()
        else:
            command = oppi
            env = {**{k: v for k, v in os.environ.items() if k != "MINI_RUN_API_KEY"}, **child_env}

        emit({"type": "start", "task": task, "model": f"allhands/{model_id}", "engine": "oppi"})
        process = subprocess.Popen(
            command,
            cwd=str(workspace),
            env=env,
            stdin=subprocess.DEVNULL,
            stdout=subprocess.PIPE,
            stderr=None,
            text=True,
            bufsize=1,
            start_new_session=True,
        )

        def forward_stop(signum, _frame):
            raise SystemExit(128 + signum)

        signal.signal(signal.SIGTERM, forward_stop)
        signal.signal(signal.SIGINT, forward_stop)

        lines: queue.Queue[str | None] = queue.Queue()

        def pump():
            for line in process.stdout:
                lines.put(line)
            lines.put(None)

        threading.Thread(target=pump, daemon=True).start()
        deadline = time.time() + args.timeout
        while True:
            remaining = deadline - time.time()
            if remaining <= 0:
                raise TimeoutError("run exceeded its time limit")
            try:
                line = lines.get(timeout=min(remaining, 5))
            except queue.Empty:
                continue
            if line is None:
                break
            line = line.strip()
            if not line.startswith("{"):
                continue
            try:
                event = json.loads(line)
            except json.JSONDecodeError:
                continue
            state["raw"].append(event)
            for compact in translate(event, state):
                emit(compact)

        code = process.wait(timeout=30)
        exit_status = "Finished" if code == 0 else f"Error (exit {code})"
    except SystemExit as exc:
        exit_status = f"Stopped ({exc.code})"
        if process and process.poll() is None:
            _terminate(process)
    except Exception as exc:
        exit_status = type(exc).__name__
        emit({"type": "error", "error": str(exc)})
    finally:
        if server is not None:
            server.shutdown()
        Path(args.traj).write_text(json.dumps({
            "engine": "oppi",
            "model": f"allhands/{model_id}",
            "events": state["raw"],
            "info": {
                "exit_status": exit_status,
                "submission": state["submission"],
                "api_calls": state["api_calls"],
                "tokens": {"input": state["tokens_in"], "output": state["tokens_out"]},
            },
        }, ensure_ascii=False), encoding="utf-8")
        emit({
            "type": "exit",
            "exit_status": exit_status,
            "submission": state["submission"],
            "cost": 0.0,
            "api_calls": state["api_calls"],
            "tokens": {"input": state["tokens_in"], "output": state["tokens_out"]},
        })
        events.close()
    return 0 if exit_status == "Finished" else 1


def free_port() -> int:
    with socket.socket() as probe:
        probe.bind(("127.0.0.1", 0))
        return probe.getsockname()[1]


def _terminate(process: subprocess.Popen) -> None:
    for sig, wait in ((signal.SIGTERM, 3), (signal.SIGKILL, 0)):
        subprocess.run(["sudo", "-n", "kill", f"-{sig.name[3:]}", "--", f"-{os.getpgid(process.pid)}"],
                       capture_output=True)
        try:
            process.wait(timeout=wait or 1)
            return
        except subprocess.TimeoutExpired:
            continue


if __name__ == "__main__":
    sys.exit(main())
