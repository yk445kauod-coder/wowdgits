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
import os
import re
from pathlib import Path
from typing import Any

try:  # the real types when litellm is importable, dicts otherwise
    from litellm.types.utils import ChatCompletionMessageToolCall, Function
except Exception:  # pragma: no cover - litellm is always present in the venv
    ChatCompletionMessageToolCall = None  # type: ignore[assignment]
    Function = None  # type: ignore[assignment]

# `|` and `｜` both show up; the backtick before `=` is optional
_MARKER = re.compile(
    r"<[|\uFF5C]DSML[|\uFF5C]`?=?([A-Za-z0-9_.\-]*)>", re.IGNORECASE
)
_CANONICAL = re.compile(
    r"<function=([A-Za-z0-9_.\-]+)>(.*?)(?:</function>|(?=<function=)|$)",
    re.IGNORECASE | re.DOTALL,
)
_PARAM = re.compile(
    r"<parameter=([A-Za-z0-9_.\-]+)>(.*?)(?:</parameter>|(?=<parameter=)|(?=<[|\uFF5C]DSML)|$)",
    re.IGNORECASE | re.DOTALL,
)
_ALIASES = {"bash": "terminal", "execute_bash": "terminal", "str_replace": "file_editor"}

# A value stops at the first markup token, wherever it landed: models close the
# block with ``</|DSML|terminal>``, with a bare ``</|DSML|>``, or leave the next
# ``<parameter=...>`` inside the previous value. Any of those in a command makes
# the shell choke, so cut the value there instead of only at ``</parameter>``.
_STOP = re.compile(
    "</?[|" + "\uff5c" + "]?DSML[^>]*>|</?parameter\\b[^>]*>|<parameter\\s*=",
    re.IGNORECASE,
)


def _clean(value: str) -> str:
    stop = _STOP.search(value)
    return (value[: stop.start()] if stop else value).strip()


_RISK_LEVELS = {"UNKNOWN", "LOW", "MEDIUM", "HIGH"}


_TYPO = re.compile(r"<parameter>\s*([A-Za-z0-9_.\-]+)\s*>", re.IGNORECASE)


def _params(body: str) -> dict[str, Any]:
    found: dict[str, Any] = {}
    for match in _PARAM.finditer(_TYPO.sub(r"<parameter=\1>", body)):
        name = match.group(1)
        value = _clean(match.group(2))
        if value and not value.startswith("</"):
            found[name] = value
    # A mangled risk level fails validation and the whole turn retries on it.
    risk = str(found.get("security_risk", "")).strip().upper()
    if "security_risk" in found and risk not in _RISK_LEVELS:
        found["security_risk"] = "MEDIUM"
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


def _take_bare_params(content: str) -> tuple[dict[str, Any], str]:
    """Parameters written without a marker block, and the content without them.

    The model sometimes drops the ``<|DSML|`=tool>`` opener and leaves only the
    ``<parameter=old_str>...`` lines after a half-formed tool call. They read as
    prose to everything downstream, so lift them out and cut them from the text.
    """
    first = re.search(r"<parameter\s*=", content, re.IGNORECASE)
    if not first:
        return {}, content
    body = content[first.start() :]
    found = _params(body)
    if not found:
        return {}, content
    kept = body
    for match in reversed(list(_PARAM.finditer(body))):
        kept = kept[: match.start()] + kept[match.end() :]
    kept = _STOP.sub("", kept)
    return found, (content[: first.start()] + kept).strip()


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


_FILE_KEYS = {"path", "old_str", "new_str", "insert_line", "view_range", "file_text"}


def _infer(arguments: dict[str, Any], known: set[str]) -> str | None:
    """Name a call whose marker lost its tool name, from the parameter shape."""
    if _FILE_KEYS & set(arguments):
        return "file_editor" if "file_editor" in known else None
    if "command" in arguments:
        for candidate in ("terminal", "file_editor"):
            if candidate in known:
                return candidate
    return None


def rescue_text_tool_calls(resp: Any, tools: Any) -> Any:
    """Attach tool calls the model wrote into its text; returns ``resp``."""
    try:
        _trace = os.getenv("TEXT_TOOL_TRACE")
        if _trace:
            Path(_trace).parent.mkdir(parents=True, exist_ok=True)
            with open(_trace, "a") as handle:
                handle.write(json.dumps(resp, default=str)[:20000] + "\n")
        choices = resp.get("choices") or []
        if not choices:
            return resp
        message = _field(choices[0], "message")
        if message is None:
            return resp
        content = _field(message, "content")
        if not isinstance(content, str) or not content:
            return resp

        known = _tool_names(tools)
        existing = list(_field(message, "tool_calls") or [])

        def _function_of(call: Any) -> Any:
            return _field(call, "function") or {}

        def _merge(call: Any, arguments: dict[str, Any]) -> None:
            function = _function_of(call)
            try:
                current = json.loads(_field(function, "arguments") or "{}")
            except (TypeError, ValueError):
                current = {}
            if not isinstance(current, dict):
                current = {}
            _set_field(function, "arguments", json.dumps({**arguments, **current}))

        # parameters left with no marker at all, after a half-formed call; a named
        # marker is handled below, where an unknown name stays prose
        named_marker = any(match.group(1) for match in _MARKER.finditer(content))
        bare, stripped = _take_bare_params(content)
        if bare and existing:
            _merge(existing[-1], bare)
            _set_field(message, "content", stripped)
            content = stripped
        elif bare and not named_marker:
            guessed = _infer(bare, known)
            if guessed:
                _set_field(message, "tool_calls", existing + [_call(guessed, bare, 0)])
                _set_field(message, "content", stripped)
                content = stripped

        parsed = _blocks(content)
        if not parsed:
            return resp

        # whatever markup is left is noise for a reader: keep the prose only
        prose = content[: min(start for _, _, start, _ in parsed)].strip()
        calls = []
        for block_name, arguments, _, _ in parsed:
            # an unknown *name* is respected and left as prose; only a marker that
            # lost its name may borrow one from the parameter shape
            name = _resolve(block_name, known) if block_name else _infer(arguments, known)
            # arguments that still carry markup would run a broken command
            if name and arguments and not _STOP.search(json.dumps(arguments)):
                calls.append((name, arguments))
        if not calls:
            _set_field(message, "content", prose)
            return resp

        pending = [
            call
            for call in existing
            if _arguments_are_empty(_field(_function_of(call), "arguments"))
            and _field(_function_of(call), "name")
        ]
        if pending:
            # the provider emitted the call but dropped its arguments
            filled: list[Any] = []
            for call in pending:
                name = str(_field(_function_of(call), "name"))
                match = next((args for call_name, args in calls if call_name == name), None)
                if match is None:
                    continue
                if ChatCompletionMessageToolCall is None or Function is None:
                    updated = dict(call)
                    updated["function"] = {**call["function"], "arguments": json.dumps(match)}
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
                existing + [_call(name, arguments, index) for index, (name, arguments) in enumerate(calls)],
            )

        _set_field(message, "content", prose)
        return resp
    except Exception:  # never let a rescue break the turn
        return resp
