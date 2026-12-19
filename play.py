"""Serve the verified 0.5.0 browser game on this computer only, from its original ZIP."""
import argparse
import hashlib
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import re
import sys
from urllib.parse import urlsplit
import webbrowser
import zipfile

NAME = 'GoldTower-Demolition-0.5.0-Web.zip'
EXPECTED = '07e643522870d51ce7cb4d6a788d0426b1ba4cea6eb18176b1dd6e902fa75b87'
TYPES = {'.wasm': 'application/wasm', '.mp4': 'video/mp4', '.js': 'text/javascript; charset=utf-8',
         '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.jpg': 'image/jpeg',
         '.png': 'image/png', '.json': 'application/json', '.txt': 'text/plain; charset=utf-8'}


def byte_range(header, length):
    if header is None:
        return 0, length - 1
    match = re.fullmatch(r'bytes=(\d{0,15})-(\d{0,15})', header.strip())
    if match:
        a, b = match.groups()
        if not a and b:
            if int(b) > 0:
                return max(0, length - int(b)), length - 1
        elif a:
            first, last = int(a), min(int(b), length - 1) if b else length - 1
            if first <= last:
                return first, last
    raise ValueError('Unsupported byte range')


class Player(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_HEAD(self):
        self.serve_game(False)

    def do_GET(self):
        self.serve_game(True)

    def serve_game(self, send_body):
        if self.headers.get('Host', '') != self.server.authority:
            return self.send_error(403)
        route = urlsplit(self.path).path
        name = 'index.html' if route == '/' else route[1:]
        try:
            info = self.server.game.getinfo(name)
        except KeyError:
            return self.send_error(404)
        size = info.file_size
        data_range = self.headers.get('Range')
        try:
            first, last = byte_range(data_range, size)
        except ValueError:
            self.send_response(416)
            self.send_header('Content-Range', f'bytes */{size}')
            self.send_header('Content-Length', '0')
            self.end_headers()
            return
        length = last - first + 1
        self.send_response(206 if data_range else 200)
        if data_range:
            self.send_header('Content-Range', f'bytes {first}-{last}/{size}')
        self.send_header('Content-Type', TYPES.get(Path(name).suffix, 'application/octet-stream'))
        self.send_header('Content-Length', str(length))
        self.send_header('Accept-Ranges', 'bytes')
        self.send_header('Cross-Origin-Opener-Policy', 'same-origin')
        self.send_header('Cross-Origin-Embedder-Policy', 'require-corp')
        self.send_header('Cross-Origin-Resource-Policy', 'same-origin')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('Cache-Control', 'no-cache')
        self.end_headers()
        if not send_body:
            return
        try:
            with self.server.game.open(info) as src:
                if first:
                    src.seek(first)
                while length:
                    part = src.read(min(length, 512 * 1024))
                    if not part:
                        break
                    self.wfile.write(part)
                    length -= len(part)
        except (ConnectionError, TimeoutError):
            pass


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('archive', type=Path, nargs='?', default=Path(__file__).with_name(NAME))
    ap.add_argument('--port', type=int, default=8560)
    ap.add_argument('--no-open', action='store_true', help='Print the URL without opening a browser.')
    args = ap.parse_args()
    if not 1024 <= args.port <= 65535:
        ap.error('Use a port between 1024 and 65535.')
    if not args.archive.is_file():
        ap.error('Place ' + NAME + ' next to play.py, or pass the full ZIP path.')
    with args.archive.open('rb') as f:
        check = hashlib.sha256()
        for part in iter(lambda: f.read(1024 * 1024), b''):
            check.update(part)
        if check.hexdigest() != EXPECTED:
            ap.error('ZIP checksum mismatch. Download a fresh copy from the v0.5.0 release.')
        f.seek(0)
        with zipfile.ZipFile(f) as game, ThreadingHTTPServer(('127.0.0.1', args.port), Player) as server:
            server.game = game
            server.authority = f'127.0.0.1:{args.port}'
            url = f'http://{server.authority}/'
            print('Gold Tower Demolition v0.5.0  ' + url + '  (Stop with Ctrl+C)', flush=True)
            if not args.no_open:
                webbrowser.open_new_tab(url)
            try:
                server.serve_forever()
            except KeyboardInterrupt:
                pass


if __name__ == '__main__':
    try:
        main()
    except (OSError, zipfile.BadZipFile) as err:
        sys.exit(str(err))
