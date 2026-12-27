"""Expose the per-conversation agent servers on the one public port.

Each conversation runs its own agent server on a random loopback port, and the
web UI connects to it directly: it takes the conversation's ``conversation_url``,
keeps the port, swaps in the browser's hostname, and opens
``wss://<page host>:<agent port>/sockets/events/<id>``. Only two ports of this
container are published (12000 and 12001), so those connections are refused
from a browser and the UI sits at "Disconnected" / "Network Error".

This proxy listens on the public port and forwards the agent-server traffic it
recognises to the right loopback port, resolving the conversation id through the
app server's own database. Everything else goes to the app server, which runs on
a private port.

The web client asks for transcripts at ``/api/v1/conversation/<id>/events/search``
while the agent server serves ``/api/conversations/<id>/events/search``; the app
server only forwards that path when ``conversation_url`` is reachable, so the
proxy rewrites it itself and injects the sandbox's session key.
"""

import asyncio
import json
import os
import shlex
import sqlite3
import time
from pathlib import Path

import aiohttp
from aiohttp import ClientSession, ClientTimeout, WSMsgType, web

import apps

HERE = Path(__file__).resolve().parent
APP_SERVER = os.getenv('OH_APP_SERVER', 'http://127.0.0.1:12003')
PORT = int(os.getenv('OH_PORT', '12000'))
DB = Path(os.getenv('OH_PERSISTENCE_DIR', str(HERE / 'data'))) / 'openhands.db'
CACHE_TTL = 5.0

_cache: dict[str, str] = {}
_session: ClientSession | None = None
_latest: list[str] = []
_cached_at = 0.0

PREVIEW_PORT = int(os.getenv('OH_PREVIEW_PORT', '12001'))
UI_DIST = HERE / 'ui' / 'dist'
SANDBOXES = Path(os.getenv('OH_SANDBOX_DIR', '/tmp/openhands-sandboxes'))
# paths that belong to the app server even though they are not under /api
SERVER_PATHS = ('/alive', '/health', '/ready', '/server_info', '/openapi.json', '/docs', '/redoc')

HOP_BY_HOP = {
    'connection', 'keep-alive', 'proxy-authenticate', 'proxy-authorization',
    'te', 'trailer', 'transfer-encoding', 'upgrade', 'host', 'content-length',
}


def _lookup() -> tuple[dict[str, str], list[str]]:
    """conversation id -> agent server URL, newest first, from the app server DB."""
    if not DB.exists():
        return {}, []
    try:
        conn = sqlite3.connect(f'file:{DB}?mode=ro', uri=True, timeout=2)
    except sqlite3.Error:
        return {}, []
    try:
        rows = conn.execute(
            'select app_conversation_id, agent_server_url '
            'from app_conversation_start_task '
            'where app_conversation_id is not null and agent_server_url is not null '
            'order by created_at desc'
        ).fetchall()
    except sqlite3.Error:
        return {}, []
    finally:
        conn.close()
    mapping: dict[str, str] = {}
    order: list[str] = []
    for conversation_id, url in rows:
        if conversation_id not in mapping:
            mapping[conversation_id] = url.rstrip('/')
            order.append(conversation_id)
    return mapping, order


def _refresh() -> tuple[dict[str, str], list[str]]:
    global _cached_at, _latest
    now = time.monotonic()
    if now - _cached_at > CACHE_TTL:
        mapping, order = _lookup()
        _cache.clear()
        _cache.update(mapping)
        _latest = order
        _cached_at = now
    return _cache, _latest


async def _live(conversation_id: str) -> bool:
    """Whether the recorded agent server still holds this conversation.

    Ports get reused: a reaped run's URL can point at a newer sandbox, which
    answers "conversation not found" over HTTP and, on a socket, streams the run
    it is actually holding. Ask it before forwarding anything.
    """
    base = _agent_base(conversation_id)
    if not base:
        return False
    key = (await _session_keys()).get(base)
    headers = {'X-Session-API-Key': key} if key else {}
    assert _session is not None
    try:
        async with _session.get(
            f'{base}/api/conversations?ids={conversation_id}',
            headers=headers,
            timeout=ClientTimeout(total=4),
        ) as res:
            if res.status != 200:
                return False
            body = await res.json()
    except Exception:
        return False
    items = (body if isinstance(body, list) else body.get('items')) or []
    return any(
        isinstance(item, dict) and str(item.get('id', '')).replace('-', '') == conversation_id
        for item in items
    )


def _conversation_id(path: str) -> str | None:
    parts = path.strip('/').split('/')
    for part in parts:
        if len(part) == 32 and all(c in '0123456789abcdef' for c in part):
            return part
    return None


def _target(path: str) -> str:
    mapping, latest = _refresh()
    if path.startswith('/sockets/events/') or path.startswith('/api/conversations/'):
        conversation_id = _conversation_id(path)
        if conversation_id and conversation_id in mapping:
            return mapping[conversation_id]
    if path.startswith('/api/git/') and latest:
        return mapping.get(latest[0], '') or APP_SERVER
    return APP_SERVER


def _headers(request: web.Request) -> dict[str, str]:
    return {k: v for k, v in request.headers.items() if k.lower() not in HOP_BY_HOP}


def _serve(root: Path, path: str) -> web.FileResponse | None:
    """A file under root, or the SPA entry for a client-side route."""
    if not root.exists():
        return None
    candidate = (root / path.lstrip('/')).resolve()
    if root.resolve() in candidate.parents and candidate.is_file():
        return web.FileResponse(candidate)
    # a cached entry is how the browser kept showing the previous app at /
    return web.FileResponse(root / 'index.html', headers={'Cache-Control': 'no-store'})


def _static(request: web.Request) -> web.StreamResponse | None:
    path = request.path
    if path.startswith(('/api', '/sockets')) or path.startswith(SERVER_PATHS):
        return None
    if request.method not in ('GET', 'HEAD'):
        return None
    if path == '/classic' or path.startswith('/classic/') or path == '/legacy' or path.startswith('/legacy/'):
        return web.HTTPFound('/')
    if path.startswith('/harness'):
        return _serve(UI_DIST, path[len('/harness'):] or '/')
    return _serve(UI_DIST, path)


async def _conversation_api(request: web.Request) -> web.StreamResponse:
    """`/api/v1/conversation/<id>/<tail>` -> the sandbox's `/api/conversations/<id>/<tail>`."""
    conversation_id = request.match_info['conversation_id']
    tail = request.match_info['tail']
    if not await _live(conversation_id):
        return web.json_response({'detail': "this run's sandbox is gone"}, status=410)
    body = await request.read()
    upstream = await _sandbox(
        conversation_id,
        request.method,
        f'/api/conversations/{conversation_id}/{tail}',
        request,
        data=body or None,
        allow_redirects=False,
    )
    if isinstance(upstream, web.Response):
        return upstream
    response = web.StreamResponse(
        status=upstream.status,
        headers={k: v for k, v in upstream.headers.items() if k.lower() not in HOP_BY_HOP},
    )
    await response.prepare(request)
    try:
        async for chunk in upstream.content.iter_any():
            await response.write(chunk)
        await response.write_eof()
    finally:
        upstream.release()
    return response


async def _proxy(request: web.Request) -> web.StreamResponse:
    static = _static(request)
    if static is not None:
        return static

    path = request.path
    base = _target(path)
    if base != APP_SERVER:
        conversation_id = _conversation_id(path)
        if conversation_id and not await _live(conversation_id):
            return web.json_response({'detail': "this run's sandbox is gone"}, status=410)
    url = f'{base}{path}'
    if request.query_string:
        url = f'{url}?{request.query_string}'
    body = await request.read()

    headers = _headers(request)
    if base != APP_SERVER:
        # the sandbox's own endpoints (interrupt, pause) are gated by its session
        # key; without it the run can be watched but never stopped
        key = (await _session_keys()).get(base)
        if key:
            headers['X-Session-API-Key'] = key
    assert _session is not None
    try:
        upstream = await _session.request(
            request.method, url, headers=headers, data=body or None, allow_redirects=False
        )
    except Exception as exc:  # sandbox gone, still starting, or port reused
        return web.json_response({'detail': f'agent server unreachable: {exc}'}, status=502)

    response = web.StreamResponse(
        status=upstream.status,
        headers={k: v for k, v in upstream.headers.items() if k.lower() not in HOP_BY_HOP},
    )
    await response.prepare(request)
    try:
        async for chunk in upstream.content.iter_any():
            await response.write(chunk)
        await response.write_eof()
    finally:
        upstream.release()
    return response


async def _socket(request: web.Request) -> web.WebSocketResponse:
    conversation_id = request.match_info['conversation_id']
    if not await _live(conversation_id):
        socket = web.WebSocketResponse()
        await socket.prepare(request)
        await socket.close(code=1008, message=b'sandbox gone')
        return socket
    base = _target(request.path)
    scheme = 'wss' if base.startswith('https') else 'ws'
    url = f'{scheme}://{base.split("://", 1)[1]}{request.path}'
    if request.query_string:
        url = f'{url}?{request.query_string}'

    socket = web.WebSocketResponse(max_msg_size=0, heartbeat=None)
    await socket.prepare(request)

    assert _session is not None
    try:
        upstream = await _session.ws_connect(url, headers=_headers(request), max_msg_size=0, heartbeat=None)
    except Exception as exc:  # sandbox gone or still starting
        await socket.close(code=1011, message=str(exc)[:120].encode())
        return socket

    async def downstream() -> None:
        async for message in upstream:
            if message.type == WSMsgType.TEXT:
                await socket.send_str(message.data)
            elif message.type == WSMsgType.BINARY:
                await socket.send_bytes(message.data)
            elif message.type in (WSMsgType.CLOSED, WSMsgType.ERROR):
                break

    pump = asyncio.create_task(downstream())
    async for message in socket:
        if message.type == WSMsgType.TEXT:
            await upstream.send_str(message.data)
        elif message.type == WSMsgType.BINARY:
            await upstream.send_bytes(message.data)
    pump.cancel()
    await upstream.close()
    await socket.close()
    return socket


def _archive(conversation_id: str) -> list[dict]:
    """Events a reaped sandbox left on disk, so old runs still open."""
    found: list[dict] = []
    for events in SANDBOXES.glob(f'*/workspace/conversations/{conversation_id}/events'):
        for file in sorted(events.glob('event-*.json')):
            try:
                found.append(json.loads(file.read_text()))
            except (OSError, ValueError):
                continue
    found.sort(key=lambda event: str(event.get('timestamp', '')))
    return found


def _archive_status(conversation_id: str) -> str | None:
    """Last status the run reported, read from the events left on disk.

    The app server forgets a run once its sandbox is released, so the list comes
    back with no status and every old run looks the same in the sidebar.
    """
    latest: tuple[str, str] = ('', '')
    for events in SANDBOXES.glob(f'*/workspace/conversations/{conversation_id}/events'):
        for file in events.glob('event-*.json'):
            name = file.name
            if name <= latest[0]:
                continue
            try:
                event = json.loads(file.read_text())
            except (OSError, ValueError):
                continue
            kind = str(event.get('kind') or '')
            value = str(event.get('value') or '')
            if kind == 'ConversationStateUpdateEvent' and event.get('key') == 'execution_status':
                latest = (name, value)
            elif kind == 'ActionEvent' and 'FinishAction' in str(event.get('action', {}).get('kind') or ''):
                latest = (name, 'finished')
            elif kind == 'AgentErrorEvent':
                latest = (name, 'error')
    return latest[1] or None


async def _runs_search(request: web.Request) -> web.Response:
    """The run list, with the status the archive remembers filled back in."""
    query = request.query_string
    async with ClientSession() as session:
        async with session.get(f'{APP_SERVER}/api/v1/app-conversations/search?{query}') as response:
            body = await response.json()
    items = body.get('items', body) if isinstance(body, dict) else body
    if isinstance(items, list):
        for item in items:
            if not isinstance(item, dict) or item.get('execution_status'):
                continue
            found = _archive_status(str(item.get('id') or ''))
            if found:
                item['execution_status'] = found
    return web.json_response(body)


async def _archive_events(request: web.Request) -> web.Response:
    conversation_id = request.match_info['conversation_id']
    if not conversation_id.isalnum():
        return web.json_response({'detail': 'bad conversation id'}, status=400)
    return web.json_response({'items': _archive(conversation_id)})


LIST_SCRIPT = """
import json, os, sys
root = os.path.abspath(sys.argv[1])
items = []
try:
    with os.scandir(root) as scan:
        for entry in scan:
            try:
                stat = entry.stat(follow_symlinks=False)
            except OSError:
                continue
            items.append({
                'name': entry.name,
                'dir': entry.is_dir(),
                'size': stat.st_size,
                'at': int(stat.st_mtime),
            })
except OSError as exc:
    print(json.dumps({'path': root, 'error': str(exc)}))
    raise SystemExit(0)
items.sort(key=lambda item: (not item['dir'], item['name'].lower()))
print(json.dumps({'path': root, 'items': items}))
"""

TEXT_SUFFIXES = {
    '.py', '.js', '.ts', '.svelte', '.json', '.md', '.txt', '.yml', '.yaml', '.toml',
    '.cfg', '.ini', '.css', '.html', '.sh', '.rs', '.go', '.java', '.c', '.h', '.sql',
    '.csv', '.log', '.env', '.lock', '.gitignore', '.dockerfile', '',
}
READ_LIMIT = 512 * 1024


_keys: dict[str, str] = {}
_keys_at = 0.0


async def _session_keys() -> dict[str, str]:
    """Agent servers demand the sandbox's session key; only the app server has it."""
    global _keys_at
    if time.monotonic() - _keys_at < 10 and _keys:
        return _keys
    assert _session is not None
    try:
        async with _session.get(f'{APP_SERVER}/api/v1/sandboxes/search?limit=100') as res:
            body = await res.json()
    except Exception:
        return _keys
    fresh: dict[str, str] = {}
    for sandbox in body.get('items') or []:
        key = sandbox.get('session_api_key')
        for exposed in sandbox.get('exposed_urls') or []:
            if key and exposed.get('name') == 'AGENT_SERVER':
                fresh[str(exposed.get('url', '')).rstrip('/')] = key
    _keys.update(fresh)
    _keys_at = time.monotonic()
    return _keys


def _agent_base(conversation_id: str) -> str | None:
    mapping, _ = _refresh()
    return mapping.get(conversation_id)


async def _sandbox(conversation_id: str, method: str, path: str, request: web.Request, **kwargs):
    base = _agent_base(conversation_id)
    if not base:
        return web.json_response({'detail': 'no sandbox recorded for this run'}, status=404)
    assert _session is not None
    headers = {k: v for k, v in request.headers.items() if k.lower() not in HOP_BY_HOP}
    key = (await _session_keys()).get(base)
    if key:
        headers['X-Session-API-Key'] = key
    try:
        return await _session.request(method, f'{base}{path}', headers=headers, **kwargs)
    except Exception as exc:
        return web.json_response({'detail': f'sandbox unreachable: {exc}'}, status=502)


async def _workspace_files(request: web.Request) -> web.Response:
    conversation_id = request.match_info['conversation_id']
    path = request.query.get('path') or '/workspace/project'
    command = f"python3 - {shlex.quote(path)} <<'PY'\n{LIST_SCRIPT.strip()}\nPY"
    upstream = await _sandbox(
        conversation_id, 'POST', '/api/bash/execute_bash_command', request,
        json={'command': command, 'timeout': 30},
    )
    if isinstance(upstream, web.Response):
        return upstream
    try:
        body = await upstream.json()
    finally:
        upstream.release()
    if body.get('exit_code') not in (0, None) or not body.get('stdout'):
        return web.json_response({'detail': body.get('stderr') or 'could not list that path'}, status=400)
    try:
        return web.json_response(json.loads(body['stdout'].strip().splitlines()[-1]))
    except (ValueError, IndexError):
        return web.json_response({'detail': 'unreadable listing'}, status=502)


async def _workspace_file(request: web.Request) -> web.Response:
    conversation_id = request.match_info['conversation_id']
    path = request.query.get('path') or ''
    if not path.startswith('/'):
        return web.json_response({'detail': 'absolute paths only'}, status=400)
    suffix = Path(path).suffix.lower()
    if suffix not in TEXT_SUFFIXES and Path(path).name.lower() not in ('makefile', 'dockerfile', 'license'):
        return web.json_response({'detail': f'{suffix or "binary"} is not shown here'}, status=415)
    upstream = await _sandbox(
        conversation_id, 'GET', '/api/file/download', request, params={'path': path}
    )
    if isinstance(upstream, web.Response):
        return upstream
    try:
        raw = await upstream.read()
        status = upstream.status
    finally:
        upstream.release()
    if status != 200:
        return web.json_response({'detail': 'could not read that file'}, status=status)
    text = raw[:READ_LIMIT].decode('utf-8', 'replace')
    return web.json_response({
        'path': path,
        'text': text,
        'truncated': len(raw) > READ_LIMIT,
    })


def _preview_origin(request: web.Request) -> str:
    """Where the second public port is reachable from the browser.

    Both published ports share a host name apart from ``work-1-``/``work-2-``,
    so the preview origin is the same host with that label swapped. A deployment
    with a dedicated domain can set OH_PREVIEW_ORIGIN instead.
    """
    configured = os.getenv('OH_PREVIEW_ORIGIN', '').strip()
    if configured:
        return configured.rstrip('/')
    host = request.headers.get('X-Forwarded-Host') or request.host
    bare = host.split(':')[0]
    # the platform terminates TLS in front of us, so a public host is https even
    # when the hop that reached us was plain http (an http iframe would be blocked
    # as mixed content inside the harness page)
    scheme = request.headers.get('X-Forwarded-Proto') or request.scheme
    local = bare in {'localhost', '127.0.0.1', '::1'} or bare.startswith('10.') or bare.startswith('192.168.')
    if not local:
        scheme = 'https'
    if bare.startswith('work-1-'):
        return f'{scheme}://work-2-{bare[len("work-1-"):]}'
    if bare.startswith('work-2-'):
        return f'{scheme}://{bare}'
    return f'{scheme}://{bare}:{PREVIEW_PORT}'


async def _preview_config(request: web.Request) -> web.Response:
    """What the preview port is serving right now.

    The preview service owns that answer: it is the one that knows whether the
    foreground port still has a living process behind it.
    """
    foreground = None
    try:
        async with ClientSession(timeout=ClientTimeout(total=4)) as session:
            async with session.get(f'http://127.0.0.1:{PREVIEW_PORT}/__apps') as response:
                foreground = (await response.json()).get('foreground')
    except (aiohttp.ClientError, asyncio.TimeoutError, ValueError):
        foreground = None
    return web.json_response({
        'origin': _preview_origin(request),
        'port': PREVIEW_PORT,
        'foreground': foreground,
    })


async def _workspace_apps(request: web.Request) -> web.Response:
    conversation_id = request.match_info['conversation_id']
    found = apps.for_conversation(conversation_id)
    return web.json_response({
        'apps': found,
        'sandbox': apps.sandbox_of(conversation_id),
        'preview': _preview_origin(request),
    })


async def _workspace_open_app(request: web.Request) -> web.Response:
    conversation_id = request.match_info['conversation_id']
    payload = await request.json()
    port = int(payload.get('port') or 0)
    found = [app for app in apps.for_conversation(conversation_id) if app['port'] == port]
    if not found:
        return web.json_response({'detail': 'that run is not listening on that port'}, status=404)
    assert _session is not None
    try:
        async with _session.get(
            f'http://127.0.0.1:{PREVIEW_PORT}/__apps/open',
            params={'port': port, 'json': '1'},
            timeout=ClientTimeout(total=5),
        ) as res:
            body = await res.json()
    except Exception as exc:
        return web.json_response({'detail': f'preview service is not answering: {exc}'}, status=502)
    return web.json_response({**body, 'origin': _preview_origin(request)})


async def _workspace_bash(request: web.Request) -> web.Response:
    conversation_id = request.match_info['conversation_id']
    payload = await request.json()
    command = str(payload.get('command') or '').strip()
    if not command:
        return web.json_response({'detail': 'empty command'}, status=400)
    upstream = await _sandbox(
        conversation_id, 'POST', '/api/bash/execute_bash_command', request,
        json={'command': command, 'cwd': payload.get('cwd') or '/workspace', 'timeout': 120},
    )
    if isinstance(upstream, web.Response):
        return upstream
    try:
        body = await upstream.json()
    finally:
        upstream.release()
    return web.json_response({
        'stdout': body.get('stdout') or '',
        'stderr': body.get('stderr') or '',
        'exit_code': body.get('exit_code'),
    })


async def _workspace_gate(request: web.Request) -> web.Response:
    """Set the sandbox's confirmation policy: AlwaysConfirm gates every action."""
    conversation_id = request.match_info['conversation_id']
    payload = await request.json()
    kind = payload.get('policy')
    if kind not in {'AlwaysConfirm', 'NeverConfirm', 'ConfirmRisky'}:
        return web.json_response({'detail': 'unknown confirmation policy'}, status=400)
    upstream = await _sandbox(
        conversation_id, 'POST', f'/api/conversations/{conversation_id}/confirmation_policy',
        request, json={'policy': {'kind': kind}},
    )
    if isinstance(upstream, web.Response):
        return upstream
    try:
        body = await upstream.json()
    finally:
        upstream.release()
    return web.json_response(body, status=upstream.status)


async def _workspace_confirm(request: web.Request) -> web.Response:
    """Accept or reject whatever the run is waiting on."""
    conversation_id = request.match_info['conversation_id']
    payload = await request.json()
    upstream = await _sandbox(
        conversation_id, 'POST',
        f'/api/conversations/{conversation_id}/events/respond_to_confirmation',
        request,
        json={'accept': bool(payload.get('accept')), 'reason': str(payload.get('reason') or 'the user rejected this action')},
    )
    if isinstance(upstream, web.Response):
        return upstream
    try:
        body = await upstream.json()
    finally:
        upstream.release()
    return web.json_response(body, status=upstream.status)


async def _start_session(app: web.Application) -> None:
    global _session
    _session = ClientSession()


async def _stop_session(app: web.Application) -> None:
    if _session is not None:
        await _session.close()


def make_app() -> web.Application:
    app = web.Application(client_max_size=64 * 1024**2)
    app.on_startup.append(_start_session)
    app.on_cleanup.append(_stop_session)
    app.router.add_get('/sockets/events/{conversation_id}', _socket)
    app.router.add_route(
        '*', '/api/v1/conversation/{conversation_id}/{tail:.*}', _conversation_api
    )
    app.router.add_get('/api/v1/app-conversations/search', _runs_search)
    app.router.add_get('/api/archive/conversations/{conversation_id}/events', _archive_events)
    app.router.add_get('/api/workspace/{conversation_id}/files', _workspace_files)
    app.router.add_get('/api/workspace/{conversation_id}/file', _workspace_file)
    app.router.add_post('/api/workspace/{conversation_id}/bash', _workspace_bash)
    app.router.add_post('/api/workspace/{conversation_id}/gate', _workspace_gate)
    app.router.add_post('/api/workspace/{conversation_id}/confirm', _workspace_confirm)
    app.router.add_get('/api/workspace/{conversation_id}/apps', _workspace_apps)
    app.router.add_post('/api/workspace/{conversation_id}/apps/open', _workspace_open_app)
    app.router.add_get('/api/preview', _preview_config)
    app.router.add_route('*', '/{tail:.*}', _proxy)
    return app


if __name__ == '__main__':
    print(f'agent proxy on :{PORT} -> app server {APP_SERVER}', flush=True)
    web.run_app(make_app(), host='0.0.0.0', port=PORT, access_log=None)
