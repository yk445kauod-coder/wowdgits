"""Find the servers a sandbox is running.

Sandboxes run as local processes next to the app server, so their apps listen on
loopback ports of this container. To host one, we need to know which sandbox owns
a port: the answer is the process holding the socket, resolved through
/proc/<pid>/fd and /proc/<pid>/cwd. Everything here is read-only.
"""

from __future__ import annotations

import os
import time
from pathlib import Path
from typing import Any

SANDBOXES = Path(os.getenv('OH_SANDBOX_DIR', '/tmp/openhands-sandboxes'))
# ports the harness itself serves on; never offered as an app
RESERVED = {12000, 12001, 12002, 12003}
SKIP_COMMANDS = ('openhands.agent_server', 'code_server_proxy')

_cache_at = 0.0
_cache: list[dict[str, Any]] = []


def _listening() -> dict[str, int]:
    """socket inode -> port for every TCP listener on this host."""
    found: dict[str, int] = {}
    for table in ('/proc/net/tcp', '/proc/net/tcp6'):
        try:
            lines = Path(table).read_text().splitlines()[1:]
        except OSError:
            continue
        for line in lines:
            fields = line.split()
            if len(fields) < 10 or fields[3] != '0A':  # 0A == TCP_LISTEN
                continue
            try:
                port = int(fields[1].rsplit(':', 1)[1], 16)
            except (IndexError, ValueError):
                continue
            found[fields[9]] = port
    return found


def _owners(wanted: dict[str, int]) -> dict[str, int]:
    """socket inode -> pid, walking the file descriptors that point at them."""
    owners: dict[str, int] = {}
    for entry in os.scandir('/proc'):
        if not entry.name.isdigit():
            continue
        pid = int(entry.name)
        fds = Path('/proc', entry.name, 'fd')
        try:
            links = list(os.scandir(fds))
        except OSError:
            continue
        for link in links:
            try:
                target = os.readlink(link.path)
            except OSError:
                continue
            if not target.startswith('socket:['):
                continue
            inode = target[8:-1]
            if inode in wanted:
                owners[inode] = pid
        if len(owners) == len(wanted):
            break
    return owners


def _detail(pid: int) -> dict[str, Any]:
    cwd = ''
    try:
        cwd = os.readlink(f'/proc/{pid}/cwd')
    except OSError:
        pass
    command = ''
    try:
        raw = Path(f'/proc/{pid}/cmdline').read_bytes().split(b'\0')
        command = ' '.join(part.decode('utf-8', 'replace') for part in raw if part)
    except OSError:
        pass
    return {'pid': pid, 'cwd': cwd, 'command': command}


def _sandbox_in(*texts: str) -> str:
    for text in texts:
        if not text:
            continue
        for marker in text.replace('"', " ").split():
            if marker.startswith(str(SANDBOXES) + "/"):
                rest = marker[len(str(SANDBOXES)) + 1 :]
                return rest.split("/")[0]
    return ""


def _sandbox_of(pid: int, detail: dict[str, Any]) -> str:
    """The sandbox a process serves.

    A server started from a shell often lives in the real workspace path, so its
    own cwd says nothing. The tmux session that runs the sandbox does keep the
    sandbox as its cwd, so walk up the ancestry until one of them does.
    """
    found = _sandbox_in(detail["cwd"], detail["command"])
    current = pid
    for _ in range(10):
        if found:
            return found
        try:
            status = Path(f"/proc/{current}/status").read_text()
        except OSError:
            return ""
        ppid = 0
        for line in status.splitlines():
            if line.startswith("PPid:"):
                ppid = int(line.split()[1])
                break
        if ppid <= 1:
            return ""
        try:
            cwd = os.readlink(f"/proc/{ppid}/cwd")
        except OSError:
            cwd = ""
        found = _sandbox_in(cwd)
        current = ppid
    return found


def listening_apps() -> list[dict[str, Any]]:
    """Every server that belongs to a sandbox: port, pid, cwd, command, sandbox."""
    global _cache, _cache_at
    if time.monotonic() - _cache_at < 3:
        return _cache
    wanted = {inode: port for inode, port in _listening().items() if port not in RESERVED}
    owners = _owners(wanted)
    apps: list[dict[str, Any]] = []
    for inode, pid in owners.items():
        port = wanted[inode]
        detail = _detail(pid)
        if any(skip in detail['command'] for skip in SKIP_COMMANDS):
            continue
        sandbox = _sandbox_of(pid, detail)
        if not sandbox:
            continue
        apps.append({'port': port, 'sandbox': sandbox, **detail})
    apps.sort(key=lambda app: app['port'])
    _cache, _cache_at = apps, time.monotonic()
    return apps


def sandbox_of(conversation_id: str) -> str:
    """The sandbox id that holds this conversation's workspace, if any."""
    matches = list(SANDBOXES.glob(f'*/workspace/conversations/{conversation_id}'))
    return matches[0].parts[-4] if matches else ''


def for_conversation(conversation_id: str) -> list[dict[str, Any]]:
    sandbox = sandbox_of(conversation_id)
    if not sandbox:
        return []
    return [{k: v for k, v in app.items() if k != 'sandbox'} | {'sandbox': sandbox}
            for app in listening_apps() if app['sandbox'] == sandbox]


def by_port(port: int) -> dict[str, Any] | None:
    for app in listening_apps():
        if app['port'] == port:
            return app
    return None
