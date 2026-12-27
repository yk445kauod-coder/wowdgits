"""Host the apps a sandbox runs on the second public port.

Every conversation sandbox can run real servers (node, flask, django, a dev
server, a websocket game). Only 12000 and 12001 are published, and 12000 is
taken by the harness, so this service owns 12001 and mounts one app at a time at
the *root* of that origin. Root mounting matters: an app that asks for
``/assets/app.js`` or ``/@vite/client`` keeps working, which a path prefix would
break.

``/__apps`` is the control surface: list the servers found in every sandbox,
choose which one is in front, look at what is running.
"""

from __future__ import annotations

import asyncio
import json
import os
import time
from pathlib import Path
from typing import Any

from aiohttp import ClientSession, WSMsgType, web

import apps

HERE = Path(__file__).resolve().parent
PORT = int(os.getenv('OH_PREVIEW_PORT', '12001'))
STATE = Path(os.getenv('OH_DATA_DIR', str(HERE / 'data'))) / 'preview.json'
HOP_BY_HOP = {
    'connection', 'keep-alive', 'proxy-authenticate', 'proxy-authorization',
    'te', 'trailer', 'transfer-encoding', 'upgrade', 'content-length',
}
_session: ClientSession | None = None


def _state() -> dict[str, Any]:
    try:
        return json.loads(STATE.read_text())
    except (OSError, ValueError):
        return {'foreground': None}


def _save(state: dict[str, Any]) -> None:
    STATE.parent.mkdir(parents=True, exist_ok=True)
    temporary = STATE.with_suffix('.tmp')
    temporary.write_text(json.dumps(state, indent=2))
    temporary.replace(STATE)


def _foreground() -> dict[str, Any] | None:
    front = _state().get('foreground')
    if not front:
        return None
    # only trust it while the port still answers for that sandbox
    live = apps.by_port(int(front.get('port', 0)))
    if not live or live['sandbox'] != front.get('sandbox'):
        return None
    return {**front, **live}


def _cors(response: web.StreamResponse) -> web.StreamResponse:
    response.headers['Access-Control-Allow-Origin'] = '*'
    response.headers['Access-Control-Allow-Methods'] = 'GET, POST, DELETE, OPTIONS'
    response.headers['Access-Control-Allow-Headers'] = 'content-type'
    return response


def _chooser(front: dict[str, Any] | None) -> str:
    found = apps.listening_apps()
    rows = ''.join(
        f'<li><a href="/__apps/open?port={app["port"]}">{app["port"]}</a>'
        f'<code>{app["cwd"] or app["command"][:80]}</code>'
        f'<span>{app["sandbox"]}</span></li>'
        for app in found
    ) or '<li class="empty">nothing is listening in any sandbox yet</li>'
    current = (
        f'<p>serving port <b>{front["port"]}</b> from sandbox <code>{front["sandbox"]}</code></p>'
        if front else '<p>no app in front yet</p>'
    )
    return f"""<!doctype html><meta charset="utf-8">
<title>apps</title>
<style>
 body{{background:#0b0c0e;color:#e8e6e1;font:14px/1.5 ui-monospace,SFMono-Regular,monospace;margin:0;padding:32px}}
 h1{{font-size:16px;letter-spacing:.14em;text-transform:uppercase;color:#8a857c}}
 a{{color:#ff6b35;text-decoration:none}}
 ul{{list-style:none;padding:0}} li{{display:flex;gap:14px;padding:10px 0;border-bottom:1px solid #1e2024}}
 code{{color:#8a857c}} span{{margin-left:auto;color:#5c5850}}
 .empty{{color:#5c5850}}
</style>
<h1>sandbox apps</h1>
{current}
<ul>{rows}</ul>
<p><a href="/">open the app in front</a></p>"""


async def _control(request: web.Request) -> web.Response:
    front = _foreground()
    response = web.json_response({
        'port': PORT,
        'foreground': front,
        'apps': apps.listening_apps(),
    })
    return _cors(response)


async def _open(request: web.Request) -> web.StreamResponse:
    port = request.query.get('port', '')
    if not port.isdigit():
        return _cors(web.json_response({'detail': 'port is required'}, status=400))
    found = apps.by_port(int(port))
    if not found:
        return _cors(web.json_response({'detail': 'nothing is listening on that port'}, status=404))
    _save({'foreground': {
        'port': found['port'],
        'sandbox': found['sandbox'],
        'cwd': found['cwd'],
        'command': found['command'],
        'at': time.strftime('%Y-%m-%dT%H:%M:%S'),
    }})
    if request.query.get('json'):
        return _cors(web.json_response(found))
    raise web.HTTPFound('/')


async def _clear(request: web.Request) -> web.Response:
    _save({'foreground': None})
    return _cors(web.json_response({'foreground': None}))


async def _forward(request: web.Request) -> web.StreamResponse:
    front = _foreground()
    if not front:
        return web.Response(text=_chooser(None), content_type='text/html')
    port = int(front['port'])
    assert _session is not None
    url = f'http://127.0.0.1:{port}{request.path_qs}'
    headers = {k: v for k, v in request.headers.items() if k.lower() not in HOP_BY_HOP}
    # apps refuse unknown Host values (vite's allowedHosts, django's ALLOWED_HOSTS)
    headers['Host'] = f'127.0.0.1:{port}'
    headers['X-Forwarded-Host'] = request.host
    headers['X-Forwarded-Proto'] = request.scheme
    headers['X-Forwarded-For'] = request.remote or ''
    body = await request.read()
    try:
        upstream = await _session.request(
            request.method, url, headers=headers, data=body or None, allow_redirects=False
        )
    except Exception as exc:
        return web.Response(
            text=_chooser(front) + f'<p style="color:#ff6b35">port {port} did not answer: {exc}</p>',
            content_type='text/html',
            status=502,
        )
    response = web.StreamResponse(
        status=upstream.status,
        headers={k: v for k, v in upstream.headers.items() if k.lower() not in HOP_BY_HOP},
    )
    location = response.headers.get('Location')
    if location:
        for local in (f'http://127.0.0.1:{port}', f'http://localhost:{port}'):
            if location.startswith(local):
                response.headers['Location'] = location[len(local):] or '/'
    await response.prepare(request)
    try:
        async for chunk in upstream.content.iter_any():
            await response.write(chunk)
        await response.write_eof()
    finally:
        upstream.release()
    return response


async def _socket(request: web.Request) -> web.WebSocketResponse:
    front = _foreground()
    socket = web.WebSocketResponse(max_msg_size=0)
    await socket.prepare(request)
    if not front:
        await socket.close(code=1011, message=b'no app in front')
        return socket
    port = int(front['port'])
    scheme = 'wss' if request.scheme == 'https' else 'ws'
    url = f'{scheme}://127.0.0.1:{port}{request.path_qs}'
    headers = {k: v for k, v in request.headers.items() if k.lower() not in HOP_BY_HOP}
    headers['Host'] = f'127.0.0.1:{port}'
    assert _session is not None
    try:
        upstream = await _session.ws_connect(url, headers=headers, max_msg_size=0, heartbeat=None)
    except Exception as exc:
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


async def _any(request: web.Request) -> web.StreamResponse:
    """Apps choose their own websocket paths (vite HMR uses `/`), so dispatch
    on the upgrade header instead of on a route."""
    if request.headers.get('Upgrade', '').lower() == 'websocket':
        return await _socket(request)
    return await _forward(request)


async def _auto_expose() -> None:
    """Serve what the last run started, without waiting to be asked.

    An agent that forgets to publish still made something; a person who opens
    the preview should see it. A deliberate choice in the apps panel wins, and a
    port that stopped answering hands the screen to the next live server.
    """
    while True:
        await asyncio.sleep(4)
        try:
            if _foreground() is not None:
                continue
            live = apps.listening_apps()
            if not live:
                continue
            newest = max(live, key=lambda app: (app.get('started') or 0, app['port']))
            _save({'foreground': {
                'port': newest['port'],
                'sandbox': newest['sandbox'],
                'cwd': newest.get('cwd'),
                'command': newest.get('command'),
                'auto': True,
            }})
        except Exception:
            continue


async def _start(app: web.Application) -> None:
    global _session
    _session = ClientSession()
    app['auto_expose'] = asyncio.create_task(_auto_expose())


async def _stop(app: web.Application) -> None:
    task = app.get('auto_expose')
    if task is not None:
        task.cancel()
    if _session is not None:
        await _session.close()


def make_app() -> web.Application:
    app = web.Application(client_max_size=64 * 1024**2)
    app.router.add_get('/__apps', _control)
    app.router.add_options('/__apps', lambda _: _cors(web.Response(status=204)))
    app.router.add_get('/__apps/open', _open)
    app.router.add_delete('/__apps', _clear)
    app.router.add_route('*', '/{tail:.*}', _any)
    app.on_startup.append(_start)
    app.on_cleanup.append(_stop)
    return app


if __name__ == '__main__':
    web.run_app(make_app(), host='0.0.0.0', port=PORT, access_log=None)
