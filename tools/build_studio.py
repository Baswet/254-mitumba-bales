"""Puts our own shoe photos on a clean cream background, without the hand that held them.

    python tools/build_studio.py

The shoes themselves are not repainted. Everything outside them is replaced. Results go to media-originals/client/*-studio.jpg,
then tools/build_media.py makes the website sizes.
"""
import os
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = os.path.join(ROOT, 'media-originals/client/')
# rough outline of the merchandise, as fractions of the photo; the exact edge is found by colour
OUTLINE = {
 'kids-canvas-check': [(.16,.26),(.2,.21),(.27,.23),(.33,.19),(.38,.18),(.5,.24),(.68,.28),(.76,.36),(.87,.44),(.905,.5),(.87,.56),(.8,.56),(.81,.62),(.77,.69),(.66,.705),(.5,.665),(.33,.55),(.2,.455),(.12,.39),(.12,.34)],
 'kids-canvas-blue': [(.075,.3),(.09,.23),(.14,.17),(.17,.09),(.28,.085),(.38,.13),(.4,.03),(.55,.035),(.605,.11),(.69,.2),(.755,.3),(.86,.45),(.86,.55),(.77,.565),(.71,.53),(.71,.6),(.69,.66),(.58,.685),(.42,.63),(.28,.51),(.14,.37)],
 'sneakers-pastel': [(.04,.22),(.08,.1),(.21,.07),(.2,.015),(.28,.015),(.33,.09),(.37,.09),(.37,.02),(.42,0),(.5,.01),(.54,.11),(.66,.14),(.73,.25),(.86,.4),(.93,.5),(.93,.55),(.85,.575),(.76,.53),(.78,.62),(.77,.67),(.68,.705),(.55,.68),(.43,.63),(.32,.51),(.19,.41),(.07,.35)],
 'sneakers-blue-black': [(.07,.26),(.18,.16),(.28,.1),(.4,.07),(.41,.015),(.5,.03),(.63,.09),(.66,.2),(.76,.3),(.88,.4),(.91,.52),(.87,.59),(.83,.6),(.85,.68),(.79,.72),(.65,.71),(.5,.69),(.41,.59),(.29,.49),(.14,.43),(.07,.34)],
 'sneakers-yellow': [(.04,.3),(.06,.2),(.2,.2),(.18,.12),(.29,.11),(.32,.015),(.42,.02),(.51,.07),(.62,.13),(.71,.2),(.77,.3),(.89,.42),(.94,.52),(.91,.575),(.83,.56),(.86,.65),(.83,.7),(.73,.73),(.6,.72),(.44,.64),(.29,.49),(.11,.43),(.05,.38)],
}
CUT = {'kids-sneakers-purple': 'ad-kids-purple', 'kids-sneakers-pink': 'kids-sneakers-pink', 'kids-sneakers-lilac': 'ad-kids-lilac', 'sneakers-blue-hand': 'sneakers-blue-hand'}


def cut(name):
    im = Image.open(SRC + name + '.jpg').convert('RGB')
    im.thumbnail((1440, 1920), Image.LANCZOS)
    a = cv2.cvtColor(np.array(im), cv2.COLOR_RGB2BGR)
    h, w = a.shape[:2]
    small = cv2.resize(a, (w // 2, h // 2), interpolation=cv2.INTER_AREA)
    p = np.array([(x * w / 2, y * h / 2) for x, y in OUTLINE[name]], np.int32)
    area = np.zeros(small.shape[:2], np.uint8)
    cv2.fillPoly(area, [p], 255)
    k = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))
    m = np.full(area.shape, cv2.GC_BGD, np.uint8)
    m[area > 0] = cv2.GC_PR_FGD
    m[cv2.erode(area, k(61)) > 0] = cv2.GC_FGD
    cv2.grabCut(small, m, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK)
    f = np.where((m == 1) | (m == 3), 255, 0).astype(np.uint8)
    f = cv2.morphologyEx(cv2.morphologyEx(f, cv2.MORPH_CLOSE, k(13)), cv2.MORPH_OPEN, k(9))
    n, lab, st, _ = cv2.connectedComponentsWithStats(f)
    f = np.where(np.isin(lab, [i for i in range(1, n) if st[i, 4] > 6000]), 255, 0).astype(np.uint8)
    f = cv2.erode(cv2.GaussianBlur(cv2.resize(f, (w, h), interpolation=cv2.INTER_CUBIC), (0, 0), 3), k(3))
    im.putalpha(Image.fromarray(f))
    return im


def studio(cutout):
    box = cutout.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()
    c = cutout.crop(box)
    W, H = 1440, 1440
    s = min(W * .8 / c.width, H * .8 / c.height)
    c = c.resize((round(c.width * s), round(c.height * s)), Image.LANCZOS)
    y, x = np.mgrid[0:H, 0:W]
    d = np.hypot((x - W * .45) / W, (y - H * .4) / H)[..., None]
    bg = Image.fromarray(np.clip(np.array([248, 242, 232]) - d * np.array([26, 30, 38]), 0, 255).astype(np.uint8))
    at = ((W - c.width) // 2, (H - c.height) // 2)
    sh = Image.new('L', (W, H), 0)
    sh.paste(c.getchannel('A').point(lambda v: v * 95 // 255), (at[0] + 14, at[1] + 26))
    bg.paste((96, 74, 52), (0, 0), sh.filter(ImageFilter.GaussianBlur(22)))
    bg.paste(c, at, c)
    return bg


if __name__ == '__main__':
    for n in OUTLINE:
        studio(cut(n)).save(SRC + n + '-studio.jpg', quality=93)
    for n, f in CUT.items():
        studio(Image.open(os.path.join(ROOT, 'assets/images/cutouts', f + '.webp')).convert('RGBA')).save(SRC + n.replace('blue-hand', 'blue-high') + '-studio.jpg', quality=93)
