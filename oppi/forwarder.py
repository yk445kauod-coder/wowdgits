"""Loopback HTTP forwarder: adds the real API key to requests from inside a run.

The agent process only ever holds a dummy key. The real one stays in this process,
which the sandboxed agent cannot read, so `env` or /proc tricks in a run leak
nothing.
"""

import json
import socketserver
import threading
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler


class _Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    upstream = ""
    api_key = ""
    log_path = ""

    def log_message(self, *args):
        pass

    def _relay(self):
        length = int(self.headers.get("content-length") or 0)
        body = self.rfile.read(length) if length else None
        base = self.upstream.rstrip("/")
        if self.path.startswith("/v1") and base.endswith("/v1"):
            base = base[: -len("/v1")]
        url = base + self.path
        headers = {
            key: self.headers[key]
            for key in ("content-type", "accept", "openai-beta")
            if self.headers.get(key)
        }
        headers["authorization"] = f"Bearer {self.api_key}"
        try:
            request = urllib.request.Request(url, data=body, method=self.command, headers=headers)
            with urllib.request.urlopen(request, timeout=900) as response:
                code, payload = response.status, response.read()
                content_type = response.headers.get("content-type", "application/json")
        except urllib.error.HTTPError as exc:
            code, payload = exc.code, exc.read()
            content_type = exc.headers.get("content-type", "application/json")
        except Exception as exc:  # network failure inside the forwarder, not the agent's problem
            code = 502
            payload = json.dumps({"error": {"message": f"forwarder: {exc}"}}).encode()
            content_type = "application/json"
        if self.log_path and code >= 400:
            with open(self.log_path, "a", encoding="utf-8") as log:
                log.write(f"{self.command} {url} -> {code}: {payload[:500]!r}\n")
        self.send_response(code)
        self.send_header("content-type", content_type)
        self.send_header("content-length", str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)

    do_GET = _relay
    do_POST = _relay


class _UnixServer(socketserver.ThreadingUnixStreamServer):
    daemon_threads = True

    def get_request(self):
        request, _ = super().get_request()
        return request, ("unix", 0)


def start(*, upstream: str, api_key: str, unix_path: str = "", port: int = 0, log_path: str = ""):
    """Serve the proxy. Returns (server, tcp_port); tcp_port is None for a unix socket."""
    handler = type(
        "Forwarder", (_Handler,), {"upstream": upstream, "api_key": api_key, "log_path": log_path}
    )
    if unix_path:
        server = _UnixServer(unix_path, handler)
        tcp_port = None
    else:
        server = socketserver.ThreadingTCPServer(("127.0.0.1", port), handler)
        server.daemon_threads = True
        tcp_port = server.server_address[1]
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server, tcp_port
