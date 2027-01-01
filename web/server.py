import http.server
import socketserver
import os
from pathlib import Path

PORT = int(os.environ.get("RYODAN_PORT", "8080"))
HOST = os.environ.get("RYODAN_HOST", "127.0.0.1")
DIRECTORY = Path(os.environ.get("RYODAN_WEB_ROOT", Path(__file__).resolve().parent)).resolve()

class DualStackServer(http.server.ThreadingHTTPServer):
    request_queue_size = 128
    daemon_threads = True

    def server_bind(self):
        self.socket.setsockopt(http.server.socket.SOL_SOCKET, http.server.socket.SO_REUSEADDR, 1)
        super().server_bind()

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(DIRECTORY), **kwargs)

    def end_headers(self):
        # Same-origin studio assets do not require wildcard CORS.

        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

if __name__ == '__main__':
    with DualStackServer((HOST, PORT), Handler) as httpd:
        print(f"Ethernium Multi-Threaded Studio Server serving at http://localhost:{PORT}")
        httpd.serve_forever()
