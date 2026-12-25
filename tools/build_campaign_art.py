"""Draws the campaign artwork: one desktop and one mobile picture per campaign, without any words.

    python tools/build_campaign_art.py [name ...]

Words, prices and buttons are never drawn into a picture: they are real text laid over it (assets/js/data/campaigns.js),
so they stay sharp, translate, and can be edited in the campaign manager. Stock is shown with the business's own photos;
licensed photos are used only for people. Nothing here is generated: every pixel is a photograph or a flat colour.
"""
import glob, os, sys
from PIL import Image, ImageDraw, ImageFilter, ImageOps, ImageFile
ImageFile.LOAD_TRUNCATED_IMAGES = True
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(ROOT, 'assets/images/campaigns')
EMBER, FLAME, AMBER, IVORY, BLACK, COCOA, HONEY, SAND, PEACH, INK = '#f7451f', '#fb702b', '#fba53e', '#f2eae0', '#0b0a0a', '#2a1610', '#ffeccd', '#e6d8c8', '#ffc9ac', '#17120f'

def load(n):
    f = glob.glob(f'{ROOT}/media-originals/*/{n}.*') + glob.glob(f'{ROOT}/assets/images/cutouts/{n}.webp')
    return ImageOps.exif_transpose(Image.open(f[0])).convert('RGBA' if f[0].endswith('.webp') and 'cutouts' in f[0] else 'RGB')

def fit(im, w, h, cx=.5, cy=.5):
    return ImageOps.fit(im, (int(w), int(h)), Image.LANCZOS, centering=(cx, cy))

def poly(base, im, pts):
    """Photo or colour inside a shape with straight sides."""
    x0, y0 = int(min(p[0] for p in pts)), int(min(p[1] for p in pts)); x1, y1 = int(max(p[0] for p in pts)), int(max(p[1] for p in pts))
    S = 3; m = Image.new('L', ((x1 - x0) * S, (y1 - y0) * S)); ImageDraw.Draw(m).polygon([((x - x0) * S, (y - y0) * S) for x, y in pts], fill=255)
    m = m.resize((x1 - x0, y1 - y0), Image.LANCZOS)
    src = Image.new('RGB', m.size, im) if isinstance(im, str) else fit(im[0], *m.size, *im[1:])
    base.paste(src, (x0, y0), m)

def slab(base, im, x, w, lean=.16, y0=0, y1=None):
    """Leaning strip from top to bottom."""
    y1 = y1 or base.height; d = (y1 - y0) * lean
    poly(base, im, [(x + d, y0), (x + w + d, y0), (x + w, y1), (x, y1)])

def card(base, im, x, y, w, h, deg, edge=10):
    """A printed photo with a thin white edge, turned a little."""
    c = Image.new('RGBA', (int(w + 2 * edge), int(h + 2 * edge)), 'white'); c.paste(fit(im[0], w, h, *im[1:]), (edge, edge))
    c = c.rotate(deg, Image.BICUBIC, expand=True)
    sh = Image.new('RGBA', c.size, (20, 10, 5, 255)); sh.putalpha(c.getchannel('A').point(lambda v: int(v * .34)))
    base.paste(sh.filter(ImageFilter.GaussianBlur(9)), (int(x + 8), int(y + 12)), sh.filter(ImageFilter.GaussianBlur(9)))
    base.paste(c, (int(x), int(y)), c)

def cut(base, n, x, y, h, deg=0, flip=False):
    im = load(n); im = ImageOps.mirror(im) if flip else im
    im = im.resize((int(im.width * h / im.height), int(h)), Image.LANCZOS)
    if deg: im = im.rotate(deg, Image.BICUBIC, expand=True)
    base.paste(im, (int(x), int(y)), im)

def spread(base, im, x, y, h, feather=90, clean=.3):
    """Studio photo whose plain background carries on across the banner. Row colours come from the clean top corner."""
    w = int(im.width * h / im.height); im = im.resize((w, int(h)), Image.LANCZOS)
    k = int(h * clean); L = im.crop((0, 0, 14, k)).resize((1, k), Image.BOX); R = im.crop((w - 14, 0, w, k)).resize((1, k), Image.BOX)
    def col(strip):
        a = strip.filter(ImageFilter.GaussianBlur(1)); px = [a.getpixel((0, i)) for i in range(k)]; av = tuple(sum(c[j] for c in px) // k for j in range(3))
        return av
    a, b = col(L), col(R)
    d = ImageDraw.Draw(base); d.rectangle([0, 0, x + w // 2, base.height], fill=a); d.rectangle([x + w // 2, 0, base.width, base.height], fill=b)
    m = Image.new('L', im.size, 255); p = m.load()
    for i in range(feather):
        v = int(255 * (i / feather) ** 1.3)
        for j in range(im.height):
            p[i, j] = v
            if x + w < base.width - 2: p[w - 1 - i, j] = v
    base.paste(im, (int(x), int(y)), m)
    return a

def new(w, h, c): return Image.new('RGB', (w, h), c)
def save(im, name, q=78):
    os.makedirs(OUT, exist_ok=True); im.save(f'{OUT}/{name}.webp', quality=q, method=6)
    im.save(f'{OUT}/_{name}.jpg') if '--proof' in sys.argv else None
def pair(name, d, m): save(d, name + '-desktop'); save(m, name + '-mobile')

# ---------- main campaigns: 2000 x 640 and 800 x 860 (picture above, words below) ----------
def hero_drop():
    b = [(load('bales-wall-colour'), .5, .4), (load('bennar-beside-bale'), .5, .1), (load('bales-green-strap'), .4, .35)]
    d = new(2000, 640, COCOA); slab(d, EMBER, 760, 30); slab(d, b[0], 806, 330); slab(d, b[1], 1152, 470); slab(d, b[2], 1638, 420)
    m = new(800, 860, COCOA); slab(m, b[0], -120, 270, y1=520); slab(m, b[1], 166, 380, y1=520); slab(m, b[2], 562, 340, y1=520); ImageDraw.Draw(m).rectangle([0, 520, 800, 534], fill=EMBER)
    pair('wholesale-drop', d, m)

def hero_ladies():
    w = load('woman-rainbow-dress'); s = [(load('dresses-print-colour'), .5, .45), (load('dresses-print-pile'), .5, .5)]
    d = new(2000, 640, '#0fae9f'); spread(d, w.crop((0, 200, 2000, 1840)), 1220, 0, 640, 60, .25)
    card(d, s[0], 930, 50, 240, 280, 6); card(d, s[1], 1010, 330, 230, 250, -7); 
    m = new(800, 860, '#0fae9f'); spread(m, w.crop((0, 230, 2000, 1900)), 201, 0, 500, 50, .25); card(m, s[0], 26, 40, 200, 230, 5); card(m, s[1], 60, 270, 190, 200, -6)
    pair('ladies-edit', d, m)

def hero_street():
    p = load('man-green-hoodie').crop((0, 120, 2000, 1900)); s = [(load('hawaii-shirts-rack-2'), .5, .5), (load('denim-rail-hand'), .5, .45)]
    d = new(2000, 640, INK); slab(d, AMBER, 770, 34); slab(d, (p, .5, .3), 822, 660); slab(d, s[0], 1500, 270); slab(d, s[1], 1788, 300)
    m = new(800, 860, INK); slab(m, (p, .5, .2), -90, 610, y1=520); slab(m, s[0], 536, 400, y1=520); ImageDraw.Draw(m).rectangle([0, 520, 800, 534], fill=AMBER)
    pair('streetwear', d, m)

def hero_kids():
    k = load('kids-yellow')
    d = new(2000, 640, '#fff06d'); spread(d, k.crop((150, 130, 1950, 1230)), 953, 0, 640, 120, .25)
    m = new(800, 860, '#fff06d'); spread(m, k.crop((180, 150, 1780, 1230)), 20, 0, 520, 60, .25)
    pair('small-styles', d, m)

# ---------- two-up: 1300 x 520 and 800 x 440 ----------
def double_ladies():
    a, b = (load('dresses-opened-bale'), .5, .4), (load('ladies-knit-top'), .5, .4)
    for n, w, h in (('desktop', 1300, 520), ('mobile', 800, 440)):
        d = new(w, h, PEACH); x = w * .5; slab(d, EMBER, x - 22, 22, .2); slab(d, a, x + 10, w * .3, .2); slab(d, b, x + w * .3 + 24, w * .4, .2); save(d, 'double-ladies-' + n)
def double_men():
    a, b = (load('hawaii-shirts-rack'), .5, .5), (load('college-jacket-green'), .5, .3)
    for n, w, h in (('desktop', 1300, 520), ('mobile', 800, 440)):
        d = new(w, h, COCOA); ImageDraw.Draw(d).ellipse([w * .47, h * -.16, w * .47 + h * 1.32, h * 1.16], fill=AMBER)
        r = int(h * 1.18); im = fit(a[0], r, r, .5, .4); m = Image.new('L', (r * 2, r * 2)); ImageDraw.Draw(m).ellipse([0, 0, r * 2, r * 2], fill=255); d.paste(im, (int(w * .52), int(h * -.09)), m.resize((r, r), Image.LANCZOS)); save(d, 'double-men-' + n)

# ---------- three-up: 900 x 640 and 800 x 340 (words on the left on phones, on top on desktop) ----------
def triple_kids():
    d = new(900, 640, AMBER); cut(d, 'ad-kids-jeans', 285, 200, 620, -4); cut(d, 'ad-kids-purple', 30, 350, 250, 8); cut(d, 'ad-kids-lilac', 660, 340, 250, -4); save(d, 'triple-kids-desktop')
    m = new(800, 340, AMBER); cut(m, 'ad-kids-jeans', 560, 10, 460, -8); cut(m, 'ad-kids-purple', 410, 120, 200, 8); save(m, 'triple-kids-mobile')
def triple_shoes():
    s = load('sneakers-heap-red')
    d = new(900, 640, EMBER); poly(d, (s, .5, .6), [(0, 300), (900, 205), (900, 640), (0, 640)]); save(d, 'triple-shoes-desktop')
    m = new(800, 340, EMBER); poly(m, (s, .5, .6), [(470, 0), (800, 0), (800, 340), (410, 340)]); save(m, 'triple-shoes-mobile')
def triple_home():
    a, b, c = (load('bedding-orange'), .5, .6), (load('bedding-yellow'), .5, .6), (load('bedding-pink'), .5, .5)
    d = new(900, 640, IVORY); 
    for i, s in enumerate((a, b, c)): d.paste(fit(s[0], 288, 390 - i % 2 * 40, *s[1:]), (int(i * 306), 250 + i % 2 * 40))
    save(d, 'triple-home-desktop')
    m = new(800, 340, IVORY); m.paste(fit(a[0], 190, 340, .5, .6), (410, 0)); m.paste(fit(b[0], 190, 340, .5, .6), (610, 0)); save(m, 'triple-home-mobile')

# ---------- category strips: 2000 x 300 and 800 x 330 ----------
STRIPS = {
 'ladies': (PEACH, ['dresses-print-pile', 'jeans-stack-tags', 'ladies-knit-top', 'dresses-opened-bale'], .3),
 'men': (COCOA, ['hawaii-shirts-rack', 'hoodies-rack-colour', 'man-hawaii-shirt', 'bales-hoodies-close'], .3),
 'kids': (HONEY, ['kids-fleece-close', 'kids-jeans-light', 'kids-canvas-check', 'kids-fleece-rail'], 0),
 'shoes': (AMBER, ['sneakers-yellow', 'kids-canvas-orange', 'sneakers-shelves', 'sneakers-pile'], .3),
 'bags': (IVORY, ['caps-shelf', 'caps-wall-white', 'backpack-wall'], 0),
 'outerwear': (INK, ['college-jacket-green', 'leather-jackets-tan', 'bomber-rust-rail', 'leather-jackets-brown'], .3),
 'home-lifestyle': (SAND, ['bedding-yellow', 'bedding-pink', 'bedding-orange', 'bale-fleece-pajamas'], 0),
}
FROM = {'bale-fleece-pajamas': ('bale-fleece-pajamas', (0, .33, 1, 1)), 'backpack-wall': ('backpack-wall', (0, 0, 1, .44)), 'bales-hoodies-close': ('bales-hoodies', (0, .45, 1, 1))}
def photo(n):
    if n in FROM:
        im = load(FROM[n][0]); c = FROM[n][1]; return im.crop((int(c[0] * im.width), int(c[1] * im.height), int(c[2] * im.width), int(c[3] * im.height)))
    return load(n)
def strip(slug):
    g, names, lean = STRIPS[slug]; ph = [photo(n) for n in names]
    for n, w, h, x, k in (('desktop', 2000, 300, 960, len(ph)), ('mobile', 800, 330, 430, 2)):
        d = new(w, h, g); sw = (w - x) / k + (h * lean / k if lean else 0) + 6
        for i in range(k): slab(d, (ph[i], .5, .45), x + i * sw + (0 if not i else 0), sw - 12, lean)
        save(d, f'strip-{slug}-{n}')

# ---------- Inside 254 and the bale page ----------
def gallery_open():
    a, b = (load('dresses-opened-bale'), .5, .45), (load('bennar-among-bales'), .5, .3)
    d = new(1300, 520, BLACK); slab(d, a, 560, 360, .16); slab(d, b, 936, 420, .16); save(d, 'gallery-opening-desktop')
    m = new(800, 440, BLACK); slab(m, a, 420, 190, .16); slab(m, b, 624, 240, .16); save(m, 'gallery-opening-mobile')
def gallery_stock():
    a = load('container-full-of-bales'); a = a.crop((0, int(a.height * .235), a.width, int(a.height * .885)))
    d = new(1300, 520, EMBER); poly(d, (a, .5, .5), [(690, 0), (1300, 0), (1300, 520), (560, 520)]); save(d, 'gallery-stock-desktop')
    m = new(800, 440, EMBER); poly(m, (a, .5, .5), [(480, 0), (800, 0), (800, 440), (400, 440)]); save(m, 'gallery-stock-mobile')

ALL = dict(drop=hero_drop, ladies=hero_ladies, street=hero_street, kids=hero_kids, dl=double_ladies, dm=double_men, tk=triple_kids, ts=triple_shoes, th=triple_home, go=gallery_open, gs=gallery_stock, **{'s-' + s: (lambda s=s: strip(s)) for s in STRIPS})
if __name__ == '__main__':
    want = [a for a in sys.argv[1:] if not a.startswith('--')]
    for k, f in ALL.items():
        if not want or k in want: f(); print(k, flush=True)
