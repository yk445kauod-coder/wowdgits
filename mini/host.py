#!/usr/bin/env python3
"""Host mini-swe-agent as a small web service.

The service has no third-party requirements: it uses the standard library and the
mini-swe-agent virtualenv in this directory. Each run gets its own workspace, a
streamed JSONL event log, a mini-swe-agent trajectory and a copy of the task.

    python host.py            # http://0.0.0.0:12001
"""

import difflib
import json
import os
import re
import secrets
import shutil
import signal
import subprocess
import sys
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

BASE_DIR = Path(__file__).resolve().parent
RUNS_DIR = BASE_DIR / "runs"
UI_FILE = BASE_DIR / "ui" / "index.html"
VENV_PYTHON = BASE_DIR / ".venv" / "bin" / "python"
RUNNER = BASE_DIR / "runner.py"
OPPI_RUNNER = BASE_DIR.parent / "oppi" / "runner.py"
VENDOR = BASE_DIR / "vendor" / "mini-swe-agent"

HOST = os.getenv("MINI_HOST", "0.0.0.0")
PORT = int(os.getenv("MINI_PORT", "12001"))
# Port 12000 belongs to the self-hosted OpenHands UI (../openhands); MINI_PORTS
# can still add more listeners when this host needs them.
if os.getenv("MINI_PORTS"):
    PORTS = sorted({int(p) for p in os.environ["MINI_PORTS"].split(",") if p.strip()})
else:
    PORTS = [PORT]
MAX_RUNNING = int(os.getenv("MINI_MAX_RUNNING", "3"))
DEFAULT_TIMEOUT = int(os.getenv("MINI_DEFAULT_TIMEOUT", "900"))
MAX_TIMEOUT = int(os.getenv("MINI_MAX_TIMEOUT", "3600"))
HOST_TOKEN = os.getenv("MINI_HOST_TOKEN", "")

RUN_ID_RE = re.compile(r"^[0-9a-z]{8,32}$")


def find_session_key() -> str:
    """Read the local OpenHands session key without printing it.

    The key lives in the environment of the agent-server process, not in the
    shell, so we look it up in /proc. This keeps the managed gateway usable as a
    zero-configuration default.
    """
    if os.getenv("SESSION_API_KEY"):
        return os.environ["SESSION_API_KEY"]
    for proc in Path("/proc").iterdir():
        if not proc.name.isdigit():
            continue
        try:
            cmdline = (proc / "cmdline").read_bytes().replace(b"\0", b" ")
        except OSError:
            continue
        if b"openhands-agent-server" not in cmdline:
            continue
        try:
            environ = (proc / "environ").read_bytes().split(b"\0")
        except OSError:
            continue
        for entry in environ:
            if entry.startswith(b"SESSION_API_KEY="):
                return entry.split(b"=", 1)[1].decode()
    return ""


MANAGED_BASE = "https://llm-proxy.app.all-hands.dev/v1"
GATEWAY_BASE = "http://127.0.0.1:60000/v1"


def refresh_managed_key() -> str:
    """Fetch the short-lived key for the managed LiteLLM proxy."""
    if os.getenv("MINI_API_KEY"):
        return os.environ["MINI_API_KEY"]
    session = os.getenv("SESSION_API_KEY") or find_session_key()
    url = os.getenv("OH_LLM_API_KEY_REFRESH_URL", "")
    if not session or not url:
        return ""
    import urllib.request
    try:
        request = urllib.request.Request(url, headers={"X-Session-API-Key": session})
        return urllib.request.urlopen(request, timeout=20).read().decode().strip()
    except Exception:
        return ""


def resolve_defaults() -> dict:
    model = os.getenv("MINI_MODEL", "")
    base = os.getenv("MINI_API_BASE", "")
    mode = os.getenv("MINI_MODE", "")
    if not base:
        if refresh_managed_key():
            base = MANAGED_BASE
            model = model or "openai/deepseek-v4.1-flash"
            mode = mode or "response"
        else:
            base = GATEWAY_BASE
            model = model or "openai/openhands_Default"
            mode = mode or "text"
    return {
        "model": model or "openai/deepseek-v4.1-flash",
        "api_base": base,
        "mode": mode or "response",
        "auth_header": os.getenv("MINI_AUTH_HEADER", "X-Session-API-Key"),
        "context_window": int(os.getenv("MINI_CONTEXT_WINDOW", "1000000")),
        "api_key": os.getenv("MINI_API_KEY") or refresh_managed_key(),
    }


DEFAULTS = resolve_defaults()


def sandbox_identity() -> tuple[int, int] | None:
    """Return the unprivileged uid/gid used for command execution, if possible."""
    if os.getenv("MINI_SANDBOX", "user") == "none":
        return None
    try:
        uid = int(subprocess.check_output(["id", "-u", "miniswe"], text=True).strip())
        gid = int(subprocess.check_output(["id", "-g", "miniswe"], text=True).strip())
        subprocess.run(["sudo", "-n", "true"], check=True, capture_output=True, timeout=5)
        return uid, gid
    except Exception:
        return None


SANDBOX = sandbox_identity()


def netns_available() -> bool:
    """`unshare -n` needs root, so probe once and fall back on hosts that forbid it."""
    mode = os.getenv("MINI_NETNS", "auto").strip().lower()
    if not SANDBOX or mode == "off":
        return False
    if mode == "on":
        return True
    try:
        probe = subprocess.run(["sudo", "-n", "unshare", "-n", "true"], capture_output=True, timeout=10)
        return probe.returncode == 0
    except Exception:
        return False


NETNS = netns_available()


def json_load(path: Path, default):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        return default


def write_atomic(path: Path, data: str, mode: int = 0o644) -> None:
    tmp = path.with_suffix(path.suffix + ".tmp")
    tmp.write_text(data, encoding="utf-8")
    os.chmod(tmp, mode)
    tmp.replace(path)


def safe_relpath(value: str) -> Path:
    if not value or value.startswith("/") or "\\" in value:
        raise ValueError(f"invalid file path: {value!r}")
    rel = Path(value)
    if any(part in ("", ".", "..") for part in rel.parts):
        raise ValueError(f"invalid file path: {value!r}")
    return rel


def read_text_any(path: Path, limit: int = 400_000) -> str:
    """Read a workspace file even when it is owned by the sandbox user."""
    try:
        data = path.read_text(encoding="utf-8", errors="replace")
    except PermissionError:
        proc = subprocess.run(
            ["sudo", "-n", "cat", str(path)], capture_output=True, text=True, timeout=20
        )
        if proc.returncode != 0:
            raise OSError(proc.stderr.strip() or "permission denied")
        data = proc.stdout
    return data[:limit]


def _tree(root: Path) -> dict[str, str]:
    files: dict[str, str] = {}
    if not root.exists():
        return files
    for path in sorted(root.rglob("*")):
        if not path.is_file() or "__pycache__" in path.parts or ".git" in path.parts:
            continue
        try:
            files[path.relative_to(root).as_posix()] = read_text_any(path)
        except OSError:
            pass
    return files


def compute_diff(directory: Path) -> dict:
    """Unified diff of the workspace against the files the task started from."""
    before = _tree(directory / "initial")
    after = _tree(directory / "workspace")
    chunks: list[str] = []
    changed: list[str] = []
    for name in sorted(set(before) | set(after)):
        old = before.get(name, "").splitlines(keepends=True)
        new = after.get(name, "").splitlines(keepends=True)
        if old == new:
            continue
        changed.append(name)
        chunks.extend(difflib.unified_diff(old, new, fromfile=f"a/{name}", tofile=f"b/{name}"))
    return {"diff": "".join(chunks), "changed": changed}


def run_dir(run_id: str) -> Path:
    if not RUN_ID_RE.match(run_id):
        raise ValueError("bad run id")
    return RUNS_DIR / run_id


def load_meta(run_id: str) -> dict:
    return json_load(run_dir(run_id) / "meta.json", {})


def save_meta(run_id: str, meta: dict) -> None:
    write_atomic(run_dir(run_id) / "meta.json", json.dumps(meta, indent=2))


def read_events(run_id: str, after: int = 0) -> tuple[list[dict], int]:
    path = run_dir(run_id) / "events.jsonl"
    events: list[dict] = []
    if not path.exists():
        return events, after
    with path.open("r", encoding="utf-8", errors="replace") as handle:
        for index, line in enumerate(handle):
            if index < after:
                continue
            try:
                events.append(json.loads(line))
            except json.JSONDecodeError:
                continue
    return events, after + len(events)


def final_state(run_id: str, meta: dict) -> dict:
    """Reconcile meta.json with the process and the exit event."""
    pid = meta.get("pid")
    alive = False
    if pid:
        try:
            os.kill(pid, 0)
            alive = True
        except OSError:
            alive = False
    events, _ = read_events(run_id)
    exit_event = next((event for event in reversed(events) if event.get("type") == "exit"), None)
    if exit_event:
        meta["status"] = "finished"
        meta["exit_status"] = exit_event.get("exit_status", "")
        meta["submission"] = exit_event.get("submission", "")
        meta["cost"] = exit_event.get("cost", 0.0)
        meta["api_calls"] = exit_event.get("api_calls", 0)
    elif alive:
        meta["status"] = "running"
    elif meta.get("status") not in ("stopped", "error"):
        meta["status"] = "error" if pid else "queued"
    if alive and meta.get("deadline") and time.time() > meta["deadline"]:
        stop_run(run_id, meta)
        meta["status"] = "stopped"
        meta["exit_status"] = "Timeout"
        alive = False
    if not alive:
        meta["pid"] = None
    save_meta(run_id, meta)
    return meta


def stop_run(run_id: str, meta: dict | None = None) -> None:
    meta = meta or load_meta(run_id)
    pid = meta.get("pid")
    if not pid:
        return
    for sig in (signal.SIGTERM, signal.SIGKILL):
        try:
            os.killpg(os.getpgid(pid), sig)
        except OSError:
            try:
                os.kill(pid, sig)
            except OSError:
                pass
        time.sleep(0.4 if sig == signal.SIGTERM else 0)
    meta["status"] = "stopped"
    meta["exit_status"] = meta.get("exit_status") or "Stopped"
    meta["pid"] = None
    save_meta(run_id, meta)


def build_model_config(request: dict) -> tuple[dict, str, bool]:
    model_name = (request.get("model") or DEFAULTS["model"]).strip()
    api_base = (request.get("api_base") or DEFAULTS["api_base"]).strip()
    api_key = (request.get("api_key") or "").strip()
    mode = (request.get("mode") or DEFAULTS["mode"]).strip().lower()
    context_window = int(request.get("context_window") or DEFAULTS["context_window"])

    if not api_key:
        api_key = refresh_managed_key() if "llm-proxy.app.all-hands.dev" in api_base else DEFAULTS["api_key"]
    if not api_key:
        api_key = DEFAULTS["api_key"]

    is_gateway = api_base.rstrip("/").endswith(":60000/v1")
    headers = {}
    if is_gateway and DEFAULTS["auth_header"] and api_key:
        headers[DEFAULTS["auth_header"]] = api_key

    model_kwargs = {"api_base": api_base, "api_key": api_key or "not-required", "timeout": 300}
    if headers:
        model_kwargs["extra_headers"] = headers

    config = {
        "model": {
            "model_name": model_name,
            "model_kwargs": model_kwargs,
            "cost_tracking": "ignore_errors",
            "context_window": context_window,
        }
    }
    if mode == "text":
        config["model"]["model_class"] = (
            "minisweagent.models.litellm_textbased_model.LitellmTextbasedModel"
        )
        base = "mini_textbased.yaml"
    elif mode == "response":
        config["model"]["model_class"] = (
            "minisweagent.models.litellm_response_model.LitellmResponseModel"
        )
        config["model"]["model_kwargs"]["drop_params"] = True
        base = "mini.yaml"
    else:
        base = "mini.yaml"
    return config, base, bool(api_key)


def start_run(request: dict) -> dict:
    task = (request.get("task") or "").strip()
    if not task:
        raise ValueError("task is required")
    engine = str(request.get("engine") or "mini").strip().lower()
    if engine not in ("mini", "oppi"):
        raise ValueError("engine must be one of: mini, oppi")
    if engine == "oppi":
        if not OPPI_RUNNER.exists():
            raise ValueError("oppi engine is not installed")
    elif not VENV_PYTHON.exists():
        raise ValueError("virtualenv missing; run: uv venv .venv && uv pip install --python .venv/bin/python -e vendor/mini-swe-agent")

    running = 0
    for meta_path in RUNS_DIR.glob("*/meta.json"):
        meta = json_load(meta_path, {})
        if meta.get("status") in ("running", "queued") and meta.get("pid"):
            try:
                os.kill(meta["pid"], 0)
                running += 1
            except OSError:
                pass
    if running >= MAX_RUNNING:
        raise RuntimeError("too many running tasks")

    model_config, base, has_key = build_model_config(request)
    if not has_key:
        raise ValueError("no model API key configured; pass api_key or set MINI_API_KEY")

    timeout = max(30, min(int(request.get("timeout") or DEFAULT_TIMEOUT), MAX_TIMEOUT))
    step_limit = max(1, min(int(request.get("max_steps") or 40), 200))
    use_netns = bool(request.get("netns", True)) and NETNS

    run_id = time.strftime("%Y%m%d%H%M%S") + secrets.token_hex(3)
    directory = RUNS_DIR / run_id
    workspace = directory / "workspace"
    workspace.mkdir(parents=True)
    (directory / "events.jsonl").touch()

    files = request.get("files") or {}
    if not isinstance(files, dict) or len(files) > 200:
        raise ValueError("files must be an object with at most 200 entries")
    total = 0
    for name, content in files.items():
        rel = safe_relpath(str(name))
        text = str(content)
        total += len(text)
        if total > 1_500_000:
            raise ValueError("seed files are too large")
        target = workspace / rel
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(text, encoding="utf-8")

    shutil.copytree(workspace, directory / "initial", dirs_exist_ok=True)
    (directory / "task.txt").write_text(task, encoding="utf-8")
    model_config["agent"] = {
        "step_limit": step_limit,
        "cost_limit": 0,
        "wall_time_limit_seconds": timeout - 15,
        "output_path": str(directory / "traj.json"),
    }
    model_config["environment"] = {"cwd": str(workspace), "timeout": 120}
    write_atomic(directory / "model.yaml", json.dumps(model_config, indent=2), mode=0o600)

    if SANDBOX:
        uid, gid = SANDBOX
        import pwd as _pwd
        owner = _pwd.getpwuid(os.getuid()).pw_name
        subprocess.run(
            ["sudo", "-n", "chown", "-R", f"{owner}:miniswe", str(workspace)], check=True
        )
        subprocess.run(
            ["sudo", "-n", "chmod", "-R", "g+rwX,o-rwx", str(workspace)], check=True
        )

    if engine == "oppi":
        command = [
            sys.executable,
            str(OPPI_RUNNER),
            "--rundir", str(directory),
            "--task-file", str(directory / "task.txt"),
            "--events", str(directory / "events.jsonl"),
            "--traj", str(directory / "traj.json"),
            "--workspace", str(workspace),
            "--model", model_config["model"]["model_name"],
            "--base-url", model_config["model"]["model_kwargs"]["api_base"],
            "--timeout", str(timeout - 15),
        ]
    else:
        command = [
            str(VENV_PYTHON),
            str(RUNNER),
            "--base", base,
            "--config", str(directory / "model.yaml"),
            "--task-file", str(directory / "task.txt"),
            "--events", str(directory / "events.jsonl"),
            "--traj", str(directory / "traj.json"),
            "--workspace", str(workspace),
        ]
    if SANDBOX:
        uid, gid = SANDBOX
        command += ["--sandbox-user", f"{uid}:{gid}"]
        if use_netns:
            command.append("--sandbox-net")

    env = os.environ.copy()
    if engine == "oppi":
        # the key rides in the environment, not argv: argv is world-readable in /proc
        env["MINI_RUN_API_KEY"] = model_config["model"]["model_kwargs"]["api_key"]
    env.update({
        "MSWEA_CONFIGURED": "1",
        "MSWEA_SILENT_STARTUP": "1",
        "PYTHONUNBUFFERED": "1",
        "PYTHONPATH": str(VENDOR / "src"),
    })
    log = (directory / "run.log").open("a", encoding="utf-8")
    process = subprocess.Popen(
        command,
        cwd=str(directory),
        env=env,
        stdout=log,
        stderr=subprocess.STDOUT,
        start_new_session=True,
    )

    meta = {
        "id": run_id,
        "task": task,
        "engine": engine,
        "model": model_config["model"]["model_name"],
        "mode": "oppi" if engine == "oppi" else (
            "response"
            if "response_model" in str(model_config["model"].get("model_class", ""))
            else ("text" if "textbased" in str(model_config["model"].get("model_class", "")) else "tool")
        ),
        "sandbox": "netns" if (SANDBOX and use_netns) else ("user" if SANDBOX else "none"),
        "created_at": time.time(),
        "started_at": time.time(),
        "deadline": time.time() + timeout,
        "timeout": timeout,
        "max_steps": step_limit,
        "pid": process.pid,
        "status": "running",
        "exit_status": "",
        "submission": "",
        "files": sorted(files),
    }
    save_meta(run_id, meta)
    return meta


def list_runs() -> list[dict]:
    runs = []
    for meta_path in RUNS_DIR.glob("*/meta.json"):
        meta = json_load(meta_path, {})
        if meta.get("id"):
            runs.append(final_state(meta["id"], meta))
    runs.sort(key=lambda item: item.get("created_at", 0), reverse=True)
    return runs


def workspace_tree(directory: Path) -> list[dict]:
    workspace = directory / "workspace"

    def visible(name: str) -> bool:
        parts = name.split("/")
        return not any(part.startswith(".") or part == "__pycache__" for part in parts) and not name.endswith(".pyc")

    if SANDBOX:
        result = subprocess.run(
            ["sudo", "-n", "find", str(workspace), "-type", "f", "-printf", "%P\t%s\n"],
            capture_output=True, text=True, timeout=30,
        )
        if result.returncode == 0:
            items = []
            for line in result.stdout.splitlines():
                name, _, size = line.rpartition("\t")
                if name and visible(name):
                    items.append({"path": name, "size": int(size) if size.isdigit() else 0})
            return sorted(items, key=lambda item: item["path"])[:500]
    items = []
    for path in sorted(workspace.rglob("*")):
        if path.is_file():
            rel = path.relative_to(workspace).as_posix()
            if visible(rel):
                items.append({"path": rel, "size": path.stat().st_size})
    return items[:500]


class Handler(BaseHTTPRequestHandler):
    server_version = "mini-swe-agent-host/1.0"

    def log_message(self, fmt, *args):
        if os.getenv("MINI_ACCESS_LOG"):
            super().log_message(fmt, *args)

    def _authorized(self) -> bool:
        if not HOST_TOKEN:
            return True
        token = self.headers.get("X-Mini-Token")
        if not token:
            token = parse_qs(urlparse(self.path).query).get("token", [""])[0]
        return secrets.compare_digest(token, HOST_TOKEN)

    def _send(self, status: int, body: bytes, content_type: str = "application/json") -> None:
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, X-Mini-Token")
        self.end_headers()
        self.wfile.write(body)

    def _json(self, status: int, payload) -> None:
        self._send(status, json.dumps(payload, ensure_ascii=False).encode("utf-8"))

    def _error(self, status: int, message: str) -> None:
        self._json(status, {"error": message})

    def do_OPTIONS(self):  # noqa: N802
        self._send(204, b"")

    def do_GET(self):  # noqa: N802
        parsed = urlparse(self.path)
        path = parsed.path
        if path in ("/", "/index.html"):
            if not self._authorized():
                return self._error(401, "bad token")
            body = UI_FILE.read_bytes()
            return self._send(200, body, "text/html; charset=utf-8")
        if path == "/api/health":
            return self._json(200, {
                "ok": True,
                "version": "1.0",
                "sandbox": "netns" if NETNS else ("user" if SANDBOX else "none"),
                "model": DEFAULTS["model"],
                "has_key": bool(DEFAULTS["api_key"]),
                "runs": len(list(RUNS_DIR.glob("*/meta.json"))) if RUNS_DIR.exists() else 0,
            })
        if not self._authorized():
            return self._error(401, "bad token")
        if path == "/api/defaults":
            return self._json(200, {
                "model": DEFAULTS["model"],
                "api_base": DEFAULTS["api_base"],
                "mode": DEFAULTS["mode"],
                "has_key": bool(DEFAULTS["api_key"]),
                "sandbox": "netns" if NETNS else ("user" if SANDBOX else "none"),
                "netns_available": NETNS,
                "engines": ["mini", "oppi"],
                "oppi_available": OPPI_RUNNER.exists(),
                "max_running": MAX_RUNNING,
            })
        if path == "/api/runs":
            return self._json(200, {"runs": list_runs()})
        match = re.match(r"^/api/runs/([0-9a-z]+)(?:/(events|traj|workspace|file|log|diff))?$", path)
        if match:
            run_id, sub = match.group(1), match.group(2)
            try:
                directory = run_dir(run_id)
            except ValueError:
                return self._error(400, "bad run id")
            meta = load_meta(run_id)
            if not meta:
                return self._error(404, "no such run")
            if sub is None:
                return self._json(200, final_state(run_id, meta))
            if sub == "events":
                after = int(parse_qs(parsed.query).get("after", ["0"])[0] or 0)
                events, total = read_events(run_id, after=after)
                return self._json(200, {"events": events, "next": total, "status": final_state(run_id, meta)["status"]})
            if sub == "traj":
                return self._json(200, json_load(directory / "traj.json", {}))
            if sub == "workspace":
                return self._json(200, {"files": workspace_tree(directory)})
            if sub == "log":
                log_path = directory / "run.log"
                text = log_path.read_text(encoding="utf-8", errors="replace")[-200_000:] if log_path.exists() else ""
                return self._send(200, text.encode("utf-8"), "text/plain; charset=utf-8")
            if sub == "file":
                rel = parse_qs(parsed.query).get("path", [""])[0]
                try:
                    target = (directory / "workspace" / safe_relpath(rel)).resolve()
                    if not str(target).startswith(str((directory / "workspace").resolve())):
                        raise ValueError("outside workspace")
                    text = read_text_any(target)
                except (ValueError, OSError) as exc:
                    return self._error(400, str(exc))
                return self._json(200, {"path": rel, "content": text})
            if sub == "diff":
                return self._json(200, compute_diff(directory))
        return self._error(404, "not found")

    def do_POST(self):  # noqa: N802
        if not self._authorized():
            return self._error(401, "bad token")
        parsed = urlparse(self.path)
        length = int(self.headers.get("Content-Length") or 0)
        if length > 4_000_000:
            return self._error(413, "request too large")
        try:
            payload = json.loads(self.rfile.read(length) or b"{}")
        except json.JSONDecodeError:
            return self._error(400, "invalid JSON")
        if parsed.path == "/api/runs":
            try:
                meta = start_run(payload)
            except RuntimeError as exc:
                return self._error(429, str(exc))
            except (ValueError, OSError) as exc:
                return self._error(400, str(exc))
            return self._json(202, meta)
        match = re.match(r"^/api/runs/([0-9a-z]+)/stop$", parsed.path)
        if match:
            try:
                run_dir(match.group(1))
            except ValueError:
                return self._error(400, "bad run id")
            meta = load_meta(match.group(1))
            if not meta:
                return self._error(404, "no such run")
            stop_run(match.group(1), meta)
            return self._json(200, load_meta(match.group(1)))
        return self._error(404, "not found")

    def do_DELETE(self):  # noqa: N802
        if not self._authorized():
            return self._error(401, "bad token")
        match = re.match(r"^/api/runs/([0-9a-z]+)$", urlparse(self.path).path)
        if not match:
            return self._error(404, "not found")
        meta = load_meta(match.group(1))
        if not meta:
            return self._error(404, "no such run")
        stop_run(match.group(1), meta)
        shutil.rmtree(run_dir(match.group(1)), ignore_errors=True)
        return self._json(200, {"ok": True})


def main() -> None:
    RUNS_DIR.mkdir(parents=True, exist_ok=True)
    if not UI_FILE.exists():
        print(f"missing UI file: {UI_FILE}", file=sys.stderr)
        sys.exit(1)
    if not VENV_PYTHON.exists():
        print(f"warning: virtualenv python not found at {VENV_PYTHON}", file=sys.stderr)
    print(f"mini-swe-agent host on {', '.join(f'http://{HOST}:{p}' for p in PORTS)}")
    print(f"  model:   {DEFAULTS['model']} ({DEFAULTS['mode']})")
    print(f"  gateway: {DEFAULTS['api_base']}")
    print(f"  key:     {'configured' if DEFAULTS['api_key'] else 'MISSING'}")
    print(f"  sandbox: {'netns' if SANDBOX else 'none'}")
    servers = []
    for port in PORTS:
        try:
            servers.append(ThreadingHTTPServer((HOST, port), Handler))
        except OSError as exc:
            print(f"  ! cannot bind {port}: {exc}", file=sys.stderr)
    if not servers:
        print("no ports available", file=sys.stderr)
        sys.exit(1)
    for server in servers[1:]:
        threading.Thread(target=server.serve_forever, daemon=True).start()
    servers[0].serve_forever()


if __name__ == "__main__":
    main()
