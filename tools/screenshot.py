"""Full-page screenshots of the local site with headless Microsoft Edge.

Usage:  python tools/screenshot.py [base_url] [name-filter]
Without a base_url (or with "-") it serves the site itself. That is the safer way: the
simple python server drops photo requests when several pages load at once.
Writes JPEGs to docs/screenshots/.
"""
import os, shutil, subprocess, sys, threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


class Server(ThreadingHTTPServer):
    request_queue_size = 256


def serve():
    srv = Server(("127.0.0.1", 0), partial(Quiet, directory=ROOT))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return f"http://127.0.0.1:{srv.server_port}/"


BASE = sys.argv[1] if len(sys.argv) > 1 and sys.argv[1] != "-" else serve()
OUT = os.path.join(os.path.dirname(__file__), "..", "docs", "screenshots")
PAPER = (255, 255, 255)

SHOTS = [
    ("home-1528", "index.html", 1528),
    ("home-1440", "index.html", 1440),
    ("home-1280", "index.html", 1280),
    ("home-1024", "index.html", 1024),
    ("home-768", "index.html", 768),
    ("home-430", "index.html", 430),
    ("home-390", "index.html", 390),
    ("home-375", "index.html", 375),
    ("home-360", "index.html", 360),
    ("shop-1440", "shop.html", 1440),
    ("shop-1024", "shop.html", 1024),
    ("shop-390", "shop.html", 390),
    ("category-kids-1440", "category.html?c=kids", 1440),
    ("category-shoes-390", "category.html?c=shoes", 390),
    ("category-ladies-768", "category.html?c=ladies", 768),
    ("category-men-1280", "category.html?c=men", 1280),
    ("product-1440", "product.html?id=creme-ladies-jeans-bale", 1440),
    ("product-1280", "product.html?id=unisex-designer-sneakers-bale", 1280),
    ("product-768", "product.html?id=premium-children-tshirts-bale", 768),
    ("product-390", "product.html?id=creme-ladies-jeans-bale", 390),
    ("new-arrivals-1440", "new-arrivals.html", 1440),
    ("most-watched-1440", "best-sellers.html", 1440),
    ("about-1440", "about.html", 1440),
    ("contact-1440", "contact.html", 1440),
    ("contact-375", "contact.html", 375),
    ("videos-1440", "inside-254.html", 1440),
    ("videos-390", "inside-254.html", 390),
    ("about-390", "about.html", 390),
    ("basket-empty-1280", "basket.html", 1280),
]


def crop(path, mobile):
    im = Image.open(path).convert("RGB")
    w, h = im.size
    px = im.load()
    bottom = h - (90 if mobile else 0)
    y = bottom - 150
    while y > 0:
        row = [px[x, y] for x in range(0, w, max(1, w // 40))]
        if any(abs(r - PAPER[0]) + abs(g - PAPER[1]) + abs(b - PAPER[2]) > 12 and min(r, g, b) < 235 and max(r, g, b) > 0 for r, g, b in row):
            break
        y -= 1
    im.crop((0, 0, w, min(h, y + 2))).save(path, optimize=True)


def shoot(shot):
    name, page, width = shot
    path = os.path.abspath(os.path.join(OUT, name + ".png"))
    prof = os.path.join(os.environ.get("TEMP", "."), "mb254-shot-" + name)
    url = f"{BASE}tools/frame.html?w={width}&src={page.replace('?', '%3F').replace('&', '%26')}"
    subprocess.run([EDGE, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1", f"--user-data-dir={prof}",
                    f"--window-size={max(width, 600)},16000", "--virtual-time-budget=5000", f"--screenshot={path}", url], check=True, capture_output=True)
    shutil.rmtree(prof, ignore_errors=True)
    Image.open(path).crop((0, 0, width, 16000)).save(path)
    crop(path, False)
    im = Image.open(path).convert("RGB")
    im.save(path[:-4] + ".jpg", quality=55, optimize=True)
    os.remove(path)
    return f"{name} {im.size}"


def main(only=None):
    """Four pages at a time, so the full set takes about a minute."""
    os.makedirs(OUT, exist_ok=True)
    shots = [s for s in SHOTS if not only or only in s[0]]
    with ThreadPoolExecutor(4) as ex:
        print("\n".join(ex.map(shoot, shots)))


if __name__ == "__main__":
    main(sys.argv[2] if len(sys.argv) > 2 else None)
