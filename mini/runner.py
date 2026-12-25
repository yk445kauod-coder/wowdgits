#!/usr/bin/env python3
"""Drive one mini-swe-agent run and stream a compact JSONL event log.

Invoked as a subprocess by host.py:

    python runner.py --base mini_textbased.yaml --config model.yaml \
        --task-file task.txt --events events.jsonl --traj traj.json \
        --workspace ws [--sandbox-user miniswe] [--sandbox-net]

Every model message and every executed action is appended to the event log so
the web UI can follow a run in real time without parsing rich console output.
"""

import argparse
import json
import os
import shlex
import sys
import time
import traceback
from pathlib import Path

from minisweagent.agents import get_agent
from minisweagent.config import get_config_from_spec
from minisweagent.environments.local import LocalEnvironment
from minisweagent.models import get_model
from minisweagent.utils.serialize import recursive_merge


def gateway_cost(response) -> float | None:
    """Real spend for one call. The proxy reports it in `usage.cost_details`; litellm's own
    `usage.cost` is 0 for a proxied Responses call, which would leave the cost cap and the UI
    readout at $0."""
    usage = getattr(response, "usage", None)
    if usage is None:
        return None
    details = getattr(usage, "cost_details", None)
    cost = details.get("upstream_inference_cost") if isinstance(details, dict) else None
    if not cost:
        cost = getattr(usage, "cost", None)
    return float(cost) if cost else None


def use_gateway_cost(model) -> None:
    """Teach any litellm model instance to report the gateway's cost instead of its own guess."""
    fallback = getattr(model, "_calculate_cost", None)
    if not callable(fallback):
        return

    def calculate(response) -> dict:
        cost = gateway_cost(response)
        return {"cost": cost} if cost else fallback(response)

    model._calculate_cost = calculate


class SandboxEnvironment(LocalEnvironment):
    """Run each command as an unprivileged user, optionally without network."""

    def __init__(self, *, sandbox_user: str, netns: bool, workspace: str, **kwargs):
        super().__init__(**kwargs)
        self.uid, self.gid = sandbox_user.split(":", 1)
        self.netns = netns
        self.workspace = workspace

    def execute(self, action: dict, cwd: str = "", *, timeout: int | None = None):
        command = action.get("command", "")
        prefix = ["sudo", "-n"]
        if self.netns:
            prefix += ["unshare", "-n", "--"]
        prefix += [
            "setpriv",
            f"--reuid={self.uid}",
            f"--regid={self.gid}",
            "--clear-groups",
            "bash",
            "-c",
        ]
        inner = (
            f"umask 002; export HOME={shlex.quote(self.workspace)} PATH=/usr/local/bin:/usr/sbin:/usr/bin:/bin; "
            f"cd {shlex.quote(self.workspace)} && {command}"
        )
        wrapped = dict(action)
        wrapped["command"] = " ".join(shlex.quote(part) for part in prefix) + " " + shlex.quote(inner)
        return super().execute(wrapped, cwd="/tmp", timeout=timeout)


def compact_message(message: dict) -> dict:
    """Keep the parts the UI needs and drop multi-megabyte raw responses.

    Handles both chat-style messages (`role` + `content`) and Responses API
    messages (`object == "response"`, `function_call_output` items).
    """
    extra = message.get("extra") or {}
    actions = extra.get("actions") or []
    role = message.get("role") or ""
    content = message.get("content")
    returncode = None

    if message.get("type") == "function_call_output":
        role = "observation"
        raw = message.get("output")
        if isinstance(raw, str):
            try:
                parsed = json.loads(raw)
                content = parsed.get("output", "")
                returncode = parsed.get("returncode")
            except (json.JSONDecodeError, AttributeError):
                content = raw
        else:
            content = str(raw or "")
    elif message.get("object") == "response":
        role = "assistant"
        parts = []
        for item in message.get("output") or []:
            if item.get("type") in ("message", "reasoning"):
                for part in item.get("content") or []:
                    if isinstance(part, dict) and part.get("type") in ("output_text", "text", "reasoning_text"):
                        parts.append(part.get("text", ""))
        content = "\n".join(part for part in parts if part).strip()
    elif isinstance(content, list):
        parts = []
        for part in content:
            if isinstance(part, dict) and part.get("type") in ("text", "input_text", "output_text"):
                parts.append(part.get("text", ""))
        content = "\n".join(part for part in parts if part)

    return {
        "role": role,
        "content": content or "",
        "actions": [
            {"command": action.get("command", ""), "tool_call_id": action.get("tool_call_id")}
            for action in actions
            if isinstance(action, dict)
        ],
        "cost": extra.get("cost", 0.0),
        "timestamp": extra.get("timestamp"),
        "returncode": returncode,
        "exit_status": extra.get("exit_status"),
        "submission": extra.get("submission"),
    }


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--base", required=True)
    parser.add_argument("--config", required=True)
    parser.add_argument("--task-file", required=True)
    parser.add_argument("--events", required=True)
    parser.add_argument("--traj", required=True)
    parser.add_argument("--workspace", required=True)
    parser.add_argument("--sandbox-user", default="")
    parser.add_argument("--sandbox-net", action="store_true")
    args = parser.parse_args()

    task = Path(args.task_file).read_text(encoding="utf-8")
    config = recursive_merge(
        get_config_from_spec(args.base),
        get_config_from_spec(args.config),
    )
    config.setdefault("agent", {})
    config["agent"]["output_path"] = str(Path(args.traj).resolve())

    model = get_model(config=config.get("model", {}))
    use_gateway_cost(model)
    if args.sandbox_user:
        env = SandboxEnvironment(
            sandbox_user=args.sandbox_user,
            netns=args.sandbox_net,
            workspace=str(Path(args.workspace).resolve()),
            cwd=str(Path(args.workspace).resolve()),
        )
    else:
        env = LocalEnvironment(cwd=str(Path(args.workspace).resolve()), timeout=120)
    agent = get_agent(model, env, config.get("agent", {}), default_type="default")

    events_path = Path(args.events)
    events = events_path.open("a", encoding="utf-8")

    def emit(event: dict) -> None:
        event.setdefault("ts", time.time())
        events.write(json.dumps(event, ensure_ascii=False) + "\n")
        events.flush()
        os.fsync(events.fileno())

    original_add_messages = agent.add_messages

    def add_messages(*messages):
        result = original_add_messages(*messages)
        for message in messages:
            emit({"type": "message", "message": compact_message(message)})
        return result

    agent.add_messages = add_messages

    emit({"type": "start", "task": task, "model": config.get("model", {}).get("model_name", "")})
    exit_status = "Error"
    submission = ""
    try:
        info = agent.run(task)
        exit_status = info.get("exit_status", "Submitted") or "Submitted"
        submission = info.get("submission", "") or ""
    except Exception as exc:  # pragma: no cover - surfaced to the UI
        exit_status = type(exc).__name__
        emit({"type": "error", "error": str(exc), "traceback": traceback.format_exc()})
    finally:
        try:
            agent.save(Path(args.traj))
        except Exception as exc:
            emit({"type": "error", "error": f"save failed: {exc}"})
        emit({
            "type": "exit",
            "exit_status": exit_status,
            "submission": submission,
            "cost": agent.cost,
            "api_calls": agent.n_calls,
        })
        events.close()
    return 0 if exit_status in ("Submitted", "SubmittedFinal", "LimitsExceeded") else 1


if __name__ == "__main__":
    sys.exit(main())
