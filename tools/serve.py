"""Serve only the game's dist tree. No build step, API or player tracking."""
import argparse
import functools
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "dist"


class GameServer(ThreadingHTTPServer):
    request_queue_size = 128


class Assets(SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def setup(self):
        super().setup()
        self.connection.settimeout(25)

    def list_directory(self, path):
        self.send_error(404)
        return None

    def send_head(self):
        path = Path(self.translate_path(self.path)).resolve()
        if not path.is_relative_to(ROOT):
            self.send_error(404)
            return None
        return super().send_head()

    def end_headers(self):
        # Revalidate between play tests, including on a return from standby.
        self.send_header("Cache-Control", "private, no-cache")
        self.send_header("X-Content-Type-Options", "nosniff")
        super().end_headers()


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--bind", default="127.0.0.1")
    cli.add_argument("--port", default=8080, type=int)
    args = cli.parse_args()
    handler = functools.partial(Assets, directory=str(ROOT))
    with GameServer((args.bind, args.port), handler) as server:
        print(f"Black Winter at http://{args.bind}:{args.port}/field.html", flush=True)
        server.serve_forever()
