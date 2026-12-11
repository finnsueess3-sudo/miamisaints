#!/usr/bin/env python3
"""Start Miami Saints with on-demand XZ-to-GLB serving for VS Code users."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from urllib.parse import unquote, urlsplit
from functools import lru_cache
from threading import Timer
import lzma
import os
import socket
import sys
import webbrowser

ROOT = Path(__file__).resolve().parent

@lru_cache(maxsize=2)
def decompress_glb_asset(xz_path: str) -> bytes:
    with lzma.open(xz_path, "rb") as stream:
        data = stream.read()
    if len(data) < 20 or data[:4] != b"glTF":
        raise ValueError(f"Decoded asset is not a valid GLB: {Path(xz_path).name}")
    declared = int.from_bytes(data[8:12], "little")
    if declared != len(data):
        raise ValueError(f"GLB length mismatch: {Path(xz_path).name}; header={declared}, decoded={len(data)}")
    return data

class MiamiHandler(SimpleHTTPRequestHandler):
    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".glb": "model/gltf-binary",
        ".js": "text/javascript; charset=utf-8",
        ".json": "application/json; charset=utf-8",
    }

    def _serve_xz_glb(self, send_body: bool) -> bool:
        request_path = unquote(urlsplit(self.path).path)
        if not request_path.lower().endswith(".glb"):
            return False
        original_path = Path(self.translate_path(request_path))
        if original_path.is_file():
            return False
        compressed_path = Path(str(original_path) + ".xz")
        if not compressed_path.is_file():
            return False
        try:
            payload = decompress_glb_asset(str(compressed_path))
        except Exception as error:
            self.send_error(500, f"GLB decompression failed: {error}")
            return True
        self.send_response(200)
        self.send_header("Content-Type", "model/gltf-binary")
        self.send_header("Content-Length", str(len(payload)))
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Pragma", "no-cache")
        self.end_headers()
        if send_body:
            self.wfile.write(payload)
        return True

    def do_GET(self):
        if self._serve_xz_glb(True): return
        super().do_GET()

    def do_HEAD(self):
        if self._serve_xz_glb(False): return
        super().do_HEAD()

    def end_headers(self):
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Pragma", "no-cache")
        super().end_headers()

def choose_port():
    forced=os.environ.get("PORT")
    candidates=[int(forced)] if forced else list(range(8000,8011))
    for port in candidates:
        try:
            probe=socket.socket(socket.AF_INET,socket.SOCK_STREAM)
            probe.setsockopt(socket.SOL_SOCKET,socket.SO_REUSEADDR,1)
            probe.bind(("127.0.0.1",port))
            probe.close()
            return port
        except OSError:
            continue
    raise RuntimeError("Ports 8000-8010 are busy. Close an old Miami server and try again.")

if __name__ == "__main__":
    os.chdir(ROOT)
    port=choose_port()
    server=ThreadingHTTPServer(("127.0.0.1",port),MiamiHandler)
    url=f"http://127.0.0.1:{port}/"
    print("\nMIAMI SAINTS SERVER READY",flush=True)
    print(f"Open: {url}",flush=True)
    print("GLB assets: original .glb.xz files are decoded on demand and served as real GLB bytes.",flush=True)
    print("Do not use VS Code Go Live for the compact archive. This server replaces Go Live.",flush=True)
    print("Keep this window open. Press Ctrl+C to stop.\n",flush=True)
    Timer(1.0, lambda: webbrowser.open_new_tab(url)).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nMiami server stopped.",flush=True)
    finally:
        server.server_close()
