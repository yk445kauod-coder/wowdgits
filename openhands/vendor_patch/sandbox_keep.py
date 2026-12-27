"""Keep sandboxes alive across an app-server restart.

ProcessSandboxService keeps its process table in memory only. When the app
server restarts, the agent servers it spawned are orphaned: the table is empty,
so every recorded sandbox reads MISSING and the runs on it are unreachable.

Record each process beside its working directory and rebuild the table the
first time the service is created in a new process. Dead entries are dropped.
"""

import os

FILE = 'sandbox_process.json'
_loaded: set[str] = set()


def save(sandbox_id: str, info) -> None:
    try:
        with open(os.path.join(info.working_dir, FILE), 'w') as handle:
            handle.write(info.model_dump_json())
    except OSError:
        pass


def forget(info) -> None:
    try:
        os.remove(os.path.join(info.working_dir, FILE))
    except OSError:
        pass


def _alive(pid: int) -> bool:
    try:
        os.kill(pid, 0)
    except ProcessLookupError:
        return False
    except PermissionError:
        return True
    return True


def load(base_dir: str, processes: dict, model) -> None:
    if base_dir in _loaded:
        return
    _loaded.add(base_dir)
    try:
        names = os.listdir(base_dir)
    except OSError:
        return
    for name in names:
        if name in processes:
            continue
        path = os.path.join(base_dir, name, FILE)
        try:
            with open(path) as handle:
                info = model.model_validate_json(handle.read())
        except (OSError, ValueError):
            continue
        if not _alive(info.pid):
            forget(info)
            continue
        processes[name] = info
