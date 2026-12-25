"""Recover tool calls a model wrote as text instead of emitting them.

Checkpoints served through a plain completion endpoint (deepseek-* here) often
answer in their native markup rather than in OpenAI ``tool_calls``:

    <|DSML|`=terminal>
    <parameter=command>ls -la</parameter>
    <parameter=security_risk>LOW</parameter>
    </parameter>

Nothing downstream understands that, so the turn looks like an ordinary
assistant message: no tool runs, and the agent loop ends with the call shown as
prose. The markup also arrives with U+FF5C (fullwidth vertical bar) instead of
``|``, which is why it reads as "DSML" noise in the transcript.

``rescue_text_tool_calls`` rewrites such blocks into real tool calls on the
response and strips them from the visible content. It is deliberately
conservative: it only acts when a block names a tool that is actually offered,
and it never raises -- a rescue must not be able to break a turn.
"""

from __future__ import annotations

import json
import re
from typing import Any

try:  # the real types when litellm is importable, dicts otherwise
    from litellm.types.utils import ChatCompletionMessageToolCall, Function
except Exception:  # pragma: no cover - litellm is always present in the venv
    ChatCompletionMessageToolCall = None  # type: ignore[assignment]
    Function = None  # type: ignore[assignment]

# `|` and `｜` both show up; the backtick before `=` is optional
_MARKER = re.compile(r"<[|\uFF5C]DSML[|\uFF5C]`?=([A-Za-z0-9_.\-]+)>", re.IGNORECASE)
_CANONICAL = re.compile(
    r"<function=([A-Za-z0-9_.\-]+)>(.*?)</function>", re.IGNORECASE | re.DOTALL
)
_PARAM = re.compile(
    r"<parameter=([A-Za-z0-9_.\-]+)>(.*?)(?:</parameter>|(?=<parameter=)|(?=<[|\uFF5C]DSML)|$)",
    re.IGNORECASE | re.DOTALL,
)
_ALIASES = {"bash": "terminal", "execute_bash": "terminal", "str_replace": "file_editor"}


def _params(body: str) -> dict[str, Any]:
    found: dict[str, Any] = {}
    for match in _PARAM.finditer(body):
        name = match.group(1)
        value = match.group(2).strip()
        # a call ends with a stray </parameter> line; it is not a value
        if value and not value.startswith("</"):
            found[name] = value
    return found


def _blocks(text: str) -> list[tuple[str, dict[str, Any], int, int]]:
    """(tool name, arguments, start, end) for every call written as text."""
    found: list[tuple[str, dict[str, Any], int, int]] = []
    for match in _MARKER.finditer(text):
        following = _MARKER.search(text, match.end())
        end = following.start() if following else len(text)
        found.append((match.group(1), _params(text[match.end() : end]), match.start(), end))
    for match in _CANONICAL.finditer(text):
        found.append((match.group(1), _params(match.group(2)), match.start(), match.end()))
    found.sort(key=lambda item: item[2])
    return found


def _tool_names(tools: Any) -> set[str]:
    names: set[str] = set()
    for tool in tools or []:
        if not isinstance(tool, dict) or tool.get("type") != "function":
            continue
        function = tool.get("function") or {}
        name = function.get("name")
        if name:
            names.add(str(name))
    return names


def _resolve(name: str, known: set[str]) -> str | None:
    if name in known:
        return name
    alias = _ALIASES.get(name)
    return alias if alias in known else None


def _call(name: str, arguments: dict[str, Any], index: int) -> Any:
    payload = {
        "id": f"call_text_{index:02d}",
        "type": "function",
        "function": {"name": name, "arguments": json.dumps(arguments)},
    }
    if ChatCompletionMessageToolCall is None or Function is None:
        return payload
    return ChatCompletionMessageToolCall(
        id=payload["id"],
        type="function",
        function=Function(name=name, arguments=payload["function"]["arguments"]),
    )


def _arguments_are_empty(raw: Any) -> bool:
    if not raw:
        return True
    if isinstance(raw, dict):
        return not raw
    try:
        return not json.loads(raw)
    except (TypeError, ValueError):
        return False


def _field(message: Any, name: str, default: Any = None) -> Any:
    if isinstance(message, dict):
        return message.get(name, default)
    return getattr(message, name, default)


def _set_field(message: Any, name: str, value: Any) -> None:
    if isinstance(message, dict):
        message[name] = value
    else:
        setattr(message, name, value)


def rescue_text_tool_calls(resp: Any, tools: Any) -> Any:
    """Attach tool calls the model wrote into its text; returns ``resp``."""
    try:
        choices = resp.get("choices") or []
        if not choices:
            return resp
        message = _field(choices[0], "message")
        if message is None:
            return resp
        content = _field(message, "content")
        if not isinstance(content, str) or not content:
            return resp
        if not (_MARKER.search(content) or "<function=" in content):
            return resp

        known = _tool_names(tools)
        blocks = [(n, a, s, e) for n, a, s, e in _blocks(content) if _resolve(n, known)]
        if not blocks:
            return resp

        existing = list(_field(message, "tool_calls") or [])
        def _function_of(call: Any) -> Any:
            return _field(call, "function") or {}

        pending = [
            call
            for call in existing
            if _arguments_are_empty(_field(_function_of(call), "arguments"))
            and _field(_function_of(call), "name")
        ]

        if pending:
            # the provider emitted the call but dropped its arguments
            filled: list[dict[str, Any]] = []
            for call in pending:
                name = str(_field(_function_of(call), "name"))
                match = next(
                    (
                        arguments
                        for block_name, arguments, _, _ in blocks
                        if _resolve(block_name, known) == name and arguments
                    ),
                    None,
                )
                if match is None:
                    continue
                if ChatCompletionMessageToolCall is None or Function is None:
                    updated = dict(call)
                    updated["function"] = {
                        **call["function"],
                        "arguments": json.dumps(match),
                    }
                else:
                    updated = ChatCompletionMessageToolCall(
                        id=str(_field(call, "id") or f"call_text_{len(filled):02d}"),
                        type="function",
                        function=Function(name=name, arguments=json.dumps(match)),
                    )
                filled.append(updated)
            if not filled:
                return resp
            _set_field(message, "tool_calls", filled + [c for c in existing if c not in pending])
        else:
            _set_field(
                message,
                "tool_calls",
                existing
                + [
                    _call(_resolve(name, known) or name, arguments, index)
                    for index, (name, arguments, _, _) in enumerate(blocks)
                ],
            )

        # keep whatever prose came before the first call
        first = min(start for _, _, start, _ in blocks)
        _set_field(message, "content", content[:first].strip())
        return resp
    except Exception:  # never let a rescue break the turn
        return resp
