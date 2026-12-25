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
"""

import asyncio
import os
import sqlite3
import time
from pathlib import Path

from aiohttp import ClientSession, WSMsgType, web

HERE = Path(__file__).resolve().parent
APP_SERVER = os.getenv('OH_APP_SERVER', 'http://127.0.0.1:12003')
PORT = int(os.getenv('OH_PORT', '12000'))
DB = Path(os.getenv('OH_PERSISTENCE_DIR', str(HERE / 'data'))) / 'openhands.db'
CACHE_TTL = 5.0

_cache: dict[str, str] = {}
_session: ClientSession | None = None
_latest: list[str] = []
_cached_at = 0.0

UI_DIST = HERE / 'ui' / 'dist'
REAL_DIST = HERE / 'frontend' / 'build'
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
            'select app_conversation_id, agent_server_url from app_conversation_start_task '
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
        _cache.clear()
        _cache.update(_lookup()[0])
        _latest = _lookup()[1]
        _cached_at = now
    return _cache, _latest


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
    return web.FileResponse(root / 'index.html')


def _static(request: web.Request) -> web.StreamResponse | None:
    path = request.path
    if path.startswith(('/api', '/sockets')) or path.startswith(SERVER_PATHS):
        return None
    if request.method not in ('GET', 'HEAD'):
        return None
    if path.startswith('/legacy'):
        return web.HTTPFound('/' + path[len('/legacy'):].lstrip('/'))
    if path.startswith('/harness'):
        return _serve(UI_DIST, path[len('/harness'):] or '/')
    return _serve(REAL_DIST, path)


async def _proxy(request: web.Request) -> web.StreamResponse:
    static = _static(request)
    if static is not None:
        return static

    path = request.path
    base = APP_SERVER if path != request.path else _target(request.path)
    url = f'{base}{path}'
    if request.query_string:
        url = f'{url}?{request.query_string}'
    body = await request.read()

    assert _session is not None
    try:
        upstream = await _session.request(
            request.method, url, headers=_headers(request), data=body or None, allow_redirects=False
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
    app.router.add_route('*', '/{tail:.*}', _proxy)
    return app


if __name__ == '__main__':
    print(f'agent proxy on :{PORT} -> app server {APP_SERVER}', flush=True)
    web.run_app(make_app(), host='0.0.0.0', port=PORT, access_log=None)
