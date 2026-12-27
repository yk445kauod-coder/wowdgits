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


def _tool_specs(tools: Any) -> dict[str, set[str]]:
    """Offered tools and the parameters each one cannot be called without."""
    specs: dict[str, set[str]] = {}
    for tool in tools or []:
        if not isinstance(tool, dict) or tool.get("type") != "function":
            continue
        function = tool.get("function") or {}
        name = function.get("name")
        if not name:
            continue
        required = (function.get("parameters") or {}).get("required") or []
        specs[str(name)] = {str(item) for item in required if isinstance(item, str)}
    return specs


def _tool_allowed(tools: Any) -> dict[str, set[str]]:
    """Parameters each offered tool accepts, so a surprise key can be spotted."""
    allowed: dict[str, set[str]] = {}
    for tool in tools or []:
        if not isinstance(tool, dict) or tool.get("type") != "function":
            continue
        function = tool.get("function") or {}
        name = function.get("name")
        properties = (function.get("parameters") or {}).get("properties") or {}
        # a tool that publishes no schema accepts whatever it is handed
        if name and isinstance(properties, dict) and properties:
            allowed[str(name)] = {str(key) for key in properties}
    return allowed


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


def _infer(arguments: dict[str, Any], specs: dict[str, set[str]]) -> str | None:
    """Name a call whose marker lost its tool name, from the parameter shape.

    Only a tool whose required parameters are all present may be chosen: guessing
    ``file_editor`` from a lone ``path`` produced a call the harness rejects, and
    the model then answered the same way until the step limit ran out.
    """
    keys = set(arguments)
    fitting = [name for name, required in specs.items() if required <= keys and (required or keys)]
    if not fitting:
        return None
    exact = [name for name in fitting if specs[name] == keys]
    if exact:
        return exact[0]
    if _FILE_KEYS & keys:
        for name in ("file_editor",):
            if name in fitting:
                return name
    if "command" in keys:
        for name in ("terminal", "file_editor"):
            if name in fitting:
                return name
    return fitting[0]


_TRACE_LIMIT = 400
_HOLLOW_BUDGET = 2
_hollow_stalls = 0
# an identical call repeated three times is a loop, not work: one run burned
# 1.8M tokens answering the same rejected task_tracker call 43 times
_REPEATS: dict[str, int] = {}
_REPEAT_LIMIT = 3


def _note_suspicious(resp: Any) -> None:
    """Keep the last responses that needed (or should have needed) a rescue.

    Model quirks are easiest to fix from the raw bytes, but a full trace fills a
    disk in an afternoon. ``TEXT_TOOL_TRACE`` writes every response to a chosen
    file; this keeps a bounded copy of only the odd ones where the harness runs.
    """
    try:
        choice = ((_field(resp, "choices") or [None])[0])
        message = _field(choice, "message") if choice is not None else None
        if message is None:
            return
        content = _field(message, "content") or ""
        calls = _field(message, "tool_calls") or []
        hollow = [
            call
            for call in calls
            if not str(_field(_field(call, "function") or {}, "arguments") or "").strip(" {}")
        ]
        suspicious = hollow or "<parameter=" in str(content) or "<function=" in str(content)
        full = os.getenv("TEXT_TOOL_TRACE")
        if not suspicious and not full:
            return
        target = Path(full or os.path.join(os.getenv("HARNESS_TRACE_DIR", "logs/completions"), "suspicious.jsonl"))
        target.parent.mkdir(parents=True, exist_ok=True)
        record = {"hollow_calls": len(hollow), "response": json.loads(json.dumps(resp, default=str))}
        previous = []
        if not full and target.exists():
            previous = target.read_text().splitlines()[-(_TRACE_LIMIT - 1) :]
        target.write_text("\n".join(previous + [json.dumps(record, default=str)[:20000]]) + "\n")
    except Exception:
        pass


def _loop_break(message: Any, calls: list[Any]) -> list[Any]:
    """Stop a call the model keeps re-sending unchanged, and say why.

    The observation is identical each time, so the turn is spent and the step
    limit is all that ends it. Once the same call has gone out twice, the third
    one is replaced by a plain correction the model has to answer differently.
    """
    if not calls:
        return calls
    signature = json.dumps(
        sorted(
            [
                [
                    str(_field(_field(call, "function") or {}, "name") or ""),
                    str(_field(_field(call, "function") or {}, "arguments") or ""),
                ]
                for call in calls
            ]
        )
    )
    count = _REPEATS.get(signature, 0) + 1
    if len(_REPEATS) > 16:
        _REPEATS.clear()
    _REPEATS[signature] = count
    if count < _REPEAT_LIMIT:
        return calls
    _REPEATS.pop(signature, None)
    previous = str(_field(message, "content") or "").strip()
    note = (
        "[harness] You have sent this exact tool call three times and it answered the same way. "
        "Running it again cannot change the outcome. Change something concrete: fix the parameters, "
        "use a different tool, or finish and explain what blocked you."
    )
    _set_field(message, "content", f"{previous}\n\n{note}".strip())
    _set_field(message, "tool_calls", None)
    return []


def rescue_text_tool_calls(resp: Any, tools: Any) -> Any:
    """Attach tool calls the model wrote into its text; returns ``resp``."""
    try:
        _note_suspicious(resp)
        choices = resp.get("choices") or []
        if not choices:
            return resp
        message = _field(choices[0], "message")
        if message is None:
            return resp
        content = _field(message, "content")
        if not isinstance(content, str) or not content:
            return resp

        specs = _tool_specs(tools)
        allowed = _tool_allowed(tools)
        known = set(specs)
        existing = list(_field(message, "tool_calls") or [])

        def _function_of(call: Any) -> Any:
            return _field(call, "function") or {}

        def _merge(call: Any, arguments: dict[str, Any]) -> bool:
            function = _function_of(call)
            try:
                current = json.loads(_field(function, "arguments") or "{}")
            except (TypeError, ValueError):
                current = {}
            if not isinstance(current, dict):
                current = {}
            merged = {**arguments, **current}
            name = str(_field(function, "name") or "")
            if not specs.get(name, set()) <= set(merged):
                return False
            _set_field(function, "arguments", json.dumps(merged))
            return True

        # parameters left with no marker at all, after a half-formed call; a named
        # marker is handled below, where an unknown name stays prose
        named_marker = any(match.group(1) for match in _MARKER.finditer(content))
        bare, stripped = _take_bare_params(content)
        if bare and existing:
            if _merge(existing[-1], bare):
                _set_field(message, "content", stripped)
                content = stripped
        elif bare and not named_marker:
            guessed = _infer(bare, specs)
            if guessed:
                existing = existing + [_call(guessed, bare, 0)]
                _set_field(message, "tool_calls", existing)
                _set_field(message, "content", stripped)
                content = stripped

        parsed = _blocks(content)
        if parsed:
            # whatever markup is left is noise for a reader: keep the prose only
            prose = content[: min(start for _, _, start, _ in parsed)].strip()
            recovered = []
            for block_name, arguments, _, _ in parsed:
                # an unknown *name* is respected and left as prose; only a marker
                # that lost its name may borrow one from the parameter shape
                name = _resolve(block_name, known) if block_name else _infer(arguments, specs)
                # arguments that still carry markup would run a broken command
                if name and arguments and not _STOP.search(json.dumps(arguments)):
                    recovered.append((name, arguments))
            if recovered:
                pending = [
                    call
                    for call in existing
                    if _arguments_are_empty(_field(_function_of(call), "arguments"))
                    and _field(_function_of(call), "name")
                ]
                if pending:
                    # the provider emitted the call but dropped its arguments
                    filled: list[Any] = []
                    for call in existing:
                        name = str(_field(_function_of(call), "name") or "")
                        if call in pending:
                            match = next((args for call_name, args in recovered if call_name == name), None)
                            if match is None:
                                continue
                            call = _rebuild(call, name, match)
                        filled.append(call)
                    existing = filled
                else:
                    existing = existing + [
                        _call(name, arguments, index) for index, (name, arguments) in enumerate(recovered)
                    ]
            _set_field(message, "content", prose)
        _settle(message, existing, specs, allowed)
        _loop_break(message, list(_field(message, "tool_calls") or []))
        return resp
    except Exception:  # never let a rescue break the turn
        return resp


def _rebuild(call: Any, name: str, arguments: dict[str, Any]) -> Any:
    if ChatCompletionMessageToolCall is None or Function is None:
        return {**call, "function": {**_field(call, "function"), "name": name, "arguments": json.dumps(arguments)}}
    return ChatCompletionMessageToolCall(
        id=str(_field(call, "id") or "call_text_00"),
        type="function",
        function=Function(name=name, arguments=json.dumps(arguments)),
    )


def _fits(name: str, arguments: dict[str, Any], specs: dict[str, set[str]], allowed: dict[str, set[str]]) -> bool:
    extra = set(arguments) - allowed[name] if allowed.get(name) else set()
    return not extra and specs.get(name, set()) <= set(arguments)


def _retarget(
    name: str, arguments: dict[str, Any], specs: dict[str, set[str]], allowed: dict[str, set[str]]
) -> str | None:
    """Another offered tool that accepts exactly these arguments, if there is one.

    A model that answers ``task_tracker(message=...)`` meant the tool whose only
    parameter is a message; the harness rejects that call without ever showing
    it, so the run would spin instead of finishing.
    """
    fitting = [
        other
        for other in specs
        if other != name and specs[other] and _fits(other, arguments, specs, allowed)
    ]
    if len(fitting) == 1:
        return fitting[0]
    if fitting:
        # the tightest contract wins: it is the one written for these arguments
        fitting.sort(key=lambda other: len(allowed.get(other, set())))
        return fitting[0]
    return None


def _settle(message: Any, calls: list[Any], specs: dict[str, set[str]], allowed: dict[str, set[str]]) -> None:
    """Keep only calls the harness can actually run, retargeting what it can.

    Two failure modes wasted whole runs: a call missing a required parameter loops
    on "missing required parameters", and a call carrying a parameter the tool does
    not take is retried by the SDK without ever reaching the transcript. Both end
    here rather than at the step limit.
    """
    global _hollow_stalls
    kept: list[Any] = []
    hollow: list[Any] = []
    dropped = 0
    for call in calls:
        function = _field(call, "function") or {}
        name = str(_field(function, "name") or "")
        try:
            arguments = json.loads(_field(function, "arguments") or "{}")
        except (TypeError, ValueError):
            arguments = {}
        if not isinstance(arguments, dict):
            arguments = {}
        if not name:
            dropped += 1
            continue
        if not arguments:
            hollow.append(call)
            continue
        if _fits(name, arguments, specs, allowed):
            kept.append(call)
            continue
        extra = set(arguments) - allowed[name] if allowed.get(name) else set()
        if extra:
            other = _retarget(name, arguments, specs, allowed)
            if other:
                kept.append(_rebuild(call, other, arguments))
                continue
            # a stray parameter is worth less than the command next to it
            trimmed = {key: value for key, value in arguments.items() if key not in extra}
            if trimmed and _fits(name, trimmed, specs, allowed):
                kept.append(_rebuild(call, name, trimmed))
                continue
        # only required parameters are missing: the harness explains that
        hollow.append(call)

    if hollow:
        _hollow_stalls += 1
        if _hollow_stalls <= _HOLLOW_BUDGET:
            kept.extend(hollow)
        else:
            dropped += len(hollow)

    if dropped:
        note = (
            "\n\n[harness] A tool call that cannot run was dropped (missing or unexpected parameters). "
            "Write every required parameter as <parameter=name>value</parameter> inside the marker."
        )
        _set_field(message, "content", str(_field(message, "content") or "").strip() + note)
    _set_field(message, "tool_calls", kept or None)
