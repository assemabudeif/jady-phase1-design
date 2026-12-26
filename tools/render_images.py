#!/usr/bin/env python3
"""Render assets/v2/img/*.webp from the 3D models (headless Chromium + Pillow).

Usage: python3 tools/render_images.py [name ...]     (no names = all)
Set THREE_DIR to a local three@0.170.0 package to run without the CDN.
"""
import base64, functools, http.server, io, os, pathlib, sys, threading
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
IMG = ROOT / "assets" / "v2" / "img"


def hero(light, side):
    """side = 1: products on the right (LTR text on the left); -1: mirrored for RTL."""
    s = side
    return dict(w=1920, h=1080, fov=26, cam=[0, 2.0, 10.5], look=[0, 1.45, 0], ph=.75, tx=2 * s, kx=-3 if s > 0 else -6, light=light,
                stones=[dict(x=2.25 * s, w=4.3, d=2.8), dict(x=3.3 * s, w=1.5, round=1, h=.4, top=.4, z=-.55)],
                arcs=[dict(x=2.2 * s, y=.75, s=2.3)],
                items=[dict(id=2, x=.95 * s, z=-.1, ry=.2 * s), dict(id="serum", x=1.9 * s, z=.45, ry=-.1), dict(id="creme", x=2.75 * s, z=.75, s=.66), dict(id=13, x=3.3 * s, y=.4, z=-.55, ry=-.2 * s)])


def scene(items, light="morning", **k):
    return dict(items=items, light=light, **k)


def jobs():
    J = {}
    for i in range(1, 19):
        J[f"p{i}"] = dict(cut=1, id=i, w=700, h=960)
        J[f"p{i}b"] = dict(cut=1, id=i, w=700, h=960, ry=.55)
        J[f"p{i}s"] = scene([dict(id=i, x=0, ry=.18)], w=900, h=990, seed=5 + i, ph=.9, fov=22, cam=[0, 1.6, 9.4], look=[0, 1.0, 0],
                            stones=[dict(x=0, w=3.0, round=1)], arcs=[dict(x=.5, y=.5, s=1.9)])
    for n in ("morning", "maghrib", "night"):
        J[f"hero_{n}"] = hero(n, 1)
        J[f"hero_{n}_rtl"] = hero(n, -1)
    tall = dict(w=600, h=880, fov=24, cam=[0, 1.7, 10.2], look=[0, 1.0, 0], ph=1.3, stones=[dict(x=0, w=2.9, round=1)], arcs=[dict(x=.2, y=.9, s=1.75)])
    for n, i, l in (("c_dry", 7, "morning"), ("c_sens", 1, "maghrib"), ("c_spots", 4, "morning"), ("c_oily", 10, "maghrib"), ("c_dand", 14, "morning"), ("c_hair", 16, "maghrib")):
        J[n] = scene([dict(id=i, x=0, ry=.15)], l, **dict(tall, seed=9 + i))
    J["consult"] = scene([dict(id=5, x=-1.0, z=.3, ry=.2), dict(id=11, x=.05, z=.5), dict(id=2, x=1.05, z=-.2, ry=-.2)], w=900, h=1200, fov=26, cam=[0, 2.0, 10.6], look=[0, 1.2, 0], ph=1.4, stones=[dict(x=0, w=4.2, d=2.6)], arcs=[dict(x=0, y=1.6, s=2.3)])
    J["hydra"] = scene([dict(id=2, x=-1.15, z=-.2, ry=.25), dict(id=11, x=-.1, z=.35), dict(id=7, x=1.1, z=.2, s=.85)], "maghrib", w=900, h=1100, fov=26, cam=[0, 1.9, 10.2], look=[0, 1.1, 0], ph=1.3, stones=[dict(x=0, w=4.4, d=2.6)], arcs=[dict(x=0, y=1.5, s=2.3)])
    J["s1"] = scene([dict(id=5, x=-.6, ry=.2), dict(id=11, x=.55, z=.3)], w=1000, h=850, seed=7, fov=26, cam=[0, 1.7, 8.6], look=[0, .9, 0], ph=.9, stones=[dict(x=0, w=4, d=2.4)], arcs=[dict(x=0, y=.8, s=2.2)])
    J["s2"] = scene([dict(id=3, x=.6, ry=-.15)], "maghrib", w=900, h=520, seed=3, fov=24, cam=[0, 1.5, 8.4], look=[0, .95, 0], ph=.6, stones=[dict(x=.6, w=2.6, round=1)], arcs=[dict(x=-1.6, y=.4, s=1.8)])
    J["s3"] = scene([dict(id=14, x=.9, z=-.1, ry=-.2), dict(id=16, x=-.2, z=.3)], "cocoa", w=900, h=520, seed=11, fov=24, cam=[0, 1.6, 9], look=[0, 1.05, 0], ph=.6, stones=[dict(x=.4, w=3.8, d=2.4)], arcs=[dict(x=-2.2, y=.6, s=1.7)])
    return J


def main():
    J = jobs(); want = sys.argv[1:] or list(J)
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    h = functools.partial(Quiet, directory=str(ROOT))
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), h); threading.Thread(target=srv.serve_forever, daemon=True).start()
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
        pg = b.new_page(); pg.set_default_timeout(300000); local = os.environ.get("THREE_DIR")
        if local:
            pg.route("**/cdn.jsdelivr.net/npm/three@0.170.0/**", lambda r: r.fulfill(path=local + r.request.url.split("three@0.170.0")[1].split("?")[0], content_type="text/javascript", headers={"access-control-allow-origin": "*"}))
        pg.on("pageerror", lambda e: print("page error:", e))
        pg.goto(f"http://127.0.0.1:{srv.server_port}/tools/render_images.html"); pg.wait_for_function("window.ready")
        for n in want:
            d = pg.evaluate("j => window.shot(j)", J[n]); im = Image.open(io.BytesIO(base64.b64decode(d.split(",")[1])))
            if not J[n].get("cut"):
                im = im.convert("RGB")
            im.save(IMG / f"{n}.webp", quality=86, method=5); print(n, im.size, flush=True)
        b.close()


if __name__ == "__main__":
    main()
