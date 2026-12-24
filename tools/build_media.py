"""Builds the website images and the media register from one table.

    python tools/build_media.py

Reads full-size originals from media-originals/{client,stock}/ (kept out of Git), writes WebP copies at
several widths to assets/images/<folder>/, and regenerates:
  assets/js/data/media.js   sizes used by the site
  docs/media-register.csv   source, owner, approval and where each file is used
Crops only remove black bars or a story caption at the edge. Watermarks are never removed.
"""
import csv, glob, json, os
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
FB = 'https://web.facebook.com/photo/?fbid='
WIDTHS = (400, 800, 1440)

# name, folder, source id, alt text, crop (left, top, right, bottom as fractions) or None
CLIENT = [
 ('bales-boys-tshirts-stack','warehouse','1487838370024766','Stacked bales of boys\u2019 T-shirts wrapped in clear plastic',None),
 ('container-full-of-bales','warehouse','1477674201041183','Open shipping container packed to the roof with bales',(0,.235,1,.885)),
 ('bales-wall-colour','warehouse','1487838350024768','Wall of colourful mitumba bales',None),
 ('container-offloading-gikomba','warehouse','1412399527568651','Workers offloading a container of bales in Gikomba',None),
 ('bales-stacked-high','warehouse','1477674207707849','Bales strapped in green stacked high',None),
 ('bales-container-doors','warehouse','1470851055056831','Bales stacked in neat rows inside an open container',(0,.12,1,.69)),
 ('man-among-bales','warehouse','1347907210684550','Man standing among hundreds of stacked bales',(0,0,1,.8)),
 ('bales-mountain','warehouse','1331944785614126','Hundreds of bales piled up in the store',None),
 ('container-unloading-team','warehouse','1412399504235320','Two workers unloading bales from a container',None),
 ('bales-hoodies','products','1331944765614128','Stacked hoodie bales',None),
 ('bales-household','products','1331944755614129','Stacked household bales',None),
 ('bales-men-shirts','products','1331944745614130','Stacked bales of men\u2019s shirts',None),
 ('bales-children','products','1331944758947462','Stacked bales of children\u2019s hoodies',None),
 ('leather-jackets-tan','products','1512638950878041','Tan leather jacket with a green lining',None),
 ('leather-jackets-brown','products','1512638940878042','Brown and black leather jackets laid out',None),
 ('leather-jackets-mixed','products','1512638904211379','Mixed leather jackets in tan, cream and black',None),
 ('dresses-print-pile','products','1508359104639359','Printed dresses with tags, fresh out of a bale',None),
 ('dresses-print-colour','products','1508359087972694','Colourful printed dresses in an opened bale',None),
 ('man-hawaii-shirt','products','1357318329743438','Man wearing a printed Hawaii shirt',None),
 ('hawaii-shirts-rack','products','1353819846759953','Printed shirts hanging on gold rails',None),
 ('hawaii-shirts-rack-2','products','1353819843426620','Rail of colourful printed shirts',None),
 ('jeans-sorting-table','products','1451424036999533','Person sorting through rows of jeans',None),
 ('jeans-sorting-staff','products','1450313343777269','Person in a cap sorting a long row of jeans',None),
 ('jeans-blue-hanging','products','1418042870337650','Blue jeans on a hanger',None),
 ('jeans-grey-row','products','1418042860337651','Grey and white jeans on display',None),
 ('jeans-tagged-rows','products','1240314148110524','Blue jeans with the shop tags still on',None),
 ('kids-jeans-light','products','1427208179421119','Light blue kids jeans with drawn patterns',None),
 ('kids-jeans-pink','products','1427208169421120','Pink kids jeans with paint-splash detail',None),
 ('sweatshirts-rack','products','1430353245773279','Sweatshirts hanging on a gold rail',None),
 ('hoodies-rack-colour','products','1430353235773280','Row of colourful sweatshirts on a rail',None),
 ('college-jacket-green','products','1413852940756643','Green college jacket in front of a full rail',None),
 ('fleece-rack','products','1391712336304037','Patterned fleece pieces on a rail',None),
 ('sneakers-pile','products','1534356402039629','Large pile of mixed sneakers',None),
 ('sneakers-shelves','products','1532772198864716','Rows of running shoes in many colours',None),
 ('kids-sneakers-pink','products','1464402072368396','Hand holding a pair of pink kids sneakers',None),
 ('sneakers-blue-hand','products','1463718985770038','Blue high-top sneakers held in one hand',None),
 ('sneakers-maroon-hand','products','1348635123945092','Maroon sneakers with white soles',None),
 ('kids-canvas-blue','products','1432051432270127','Blue kids canvas shoes in front of a full bale of pairs',None),
 ('kids-canvas-orange','products','1214566224018650','Orange kids canvas shoe held in one hand',None),
 ('roller-skates','gallery','1337814338360504','Pink and white roller skates',None),
 ('caps-shelf','gallery','1504968101645126','Shelves of caps with one held up to the camera',None),
 ('bedding-pink','gallery','1480844150724188','Folded pink and floral bedding',None),
 ('denim-jackets-orange','products','1432981335510470','Orange denim jacket at the front of a full rail',None),
]
STOCK = [
 ('backpack-wall','categories','https://unsplash.com/photos/lBrrNzqb-zQ','Wall of colourful backpacks','@aliyaghoubi1'),
 ('denim-trio','categories','https://unsplash.com/photos/fi54LXMIdHI','Three friends in full denim outfits','Dwayne joe (@spliff_dj_joe)'),
 ('market-denim','categories','https://unsplash.com/photos/XlKAu2sSpic','Two people holding up denim and wool jackets to choose from','@bienarts14'),
 ('palm-shirt','categories','https://unsplash.com/photos/yIFLUYV-3eY','Person in a palm-print shirt and ripped jeans','@lens_of_verny'),
 ('model-floral-dress-cutout','categories','https://unsplash.com/photos/kOLwfl9Vrf4','Woman in a floral print dress and matching gloves','Janay Peters (@jpetersbydesign), background removed'),
 ('orange-jacket','categories','https://unsplash.com/photos/yjwehHiMGpg','Woman in an orange jacket and green velvet trousers','@xtrovarts'),
]
STOCK_CROP = {'backpack-wall': (0, 0, 1, .44)}


# Background taken away by hand from our own photos above. The .webp files are the originals.
CUTOUTS = ['sneakers-blue-hand', 'kids-jeans-pink', 'sneakers-maroon-hand', 'kids-sneakers-pink']


def used_in(name):
    hits = []
    for f in glob.glob(os.path.join(ROOT, '*.html')) + glob.glob(os.path.join(ROOT, 'assets/js/**/*.js'), recursive=True):
        f2 = os.path.relpath(f, ROOT).replace('\\', '/')
        if '/dist/' in f2 or f2.endswith('data/media.js'):
            continue
        t = open(f, encoding='utf8').read()
        if f"'{name}'" in t or f'"{name}"' in t or f'/{name}-' in t:
            hits.append(f2.replace('assets/js/', ''))
    return '; '.join(hits) or 'not used yet'


def main():
    media, rows = {}, []
    items = [(n, d, 'client', FB + s, a, c, '254 Mitumba Bales (own Facebook page)') for n, d, s, a, c in CLIENT] + \
            [(n, d, 'stock', s, a, STOCK_CROP.get(n), o) for n, d, s, a, o in STOCK]
    for name, folder, kind, src, alt, crop, owner in items:
        f = glob.glob(os.path.join(ROOT, 'media-originals', kind, name + '.*'))
        if not f:
            raise SystemExit(f'missing original: {name}')
        im = Image.open(f[0])
        im = im.convert('RGBA' if im.mode == 'RGBA' else 'RGB')
        if crop:
            w, h = im.size
            im = im.crop((int(crop[0]*w), int(crop[1]*h), int(crop[2]*w), int(crop[3]*h)))
        out = os.path.join(ROOT, 'assets/images', folder)
        os.makedirs(out, exist_ok=True)
        sizes = []
        for w in (400, 800, im.width) if im.mode == 'RGBA' else WIDTHS:
            if w > im.width:
                continue
            p = os.path.join(out, f'{name}-{w}.webp')
            if not os.path.exists(p):
                im.resize((w, round(im.height * w / im.width)), Image.LANCZOS).save(p, quality=70 if w > 400 else 72, method=5)
            sizes.append(w)
        media[name] = {'dir': folder, 'w': im.width, 'h': im.height, 'sizes': sizes, 'alt': alt, **({'stock': owner} if kind == 'stock' else {})}
        rows.append([f'assets/images/{folder}/{name}-*.webp', 'photo', src, owner,
                     'B: client-owned, awaiting approval' if kind == 'client' else 'Unsplash License (free commercial use)',
                     alt, f'{im.width}x{im.height}', 'portrait' if im.height > im.width else 'landscape' if im.width > im.height else 'square', used_in(name)])
    for name in CUTOUTS:
        src = next(r for r in rows if r[0].endswith(f'/{name}-*.webp'))
        im = Image.open(os.path.join(ROOT, 'assets/images/cutouts', name + '.webp'))
        rows.append([f'assets/images/cutouts/{name}.webp', 'photo', src[2], src[3] + ', background removed', src[4], src[5],
                     f'{im.width}x{im.height}', 'portrait' if im.height > im.width else 'landscape', 'data/cutouts.js; pages/new-arrivals.js'])
    with open(os.path.join(ROOT, 'assets/js/data/media.js'), 'w', encoding='utf8', newline='\n') as fh:
        fh.write('// Generated by tools/build_media.py. Do not edit by hand.\nexport const MEDIA = ' + json.dumps(media, ensure_ascii=False, indent=1) + ';\n')
    with open(os.path.join(ROOT, 'docs/media-register.csv'), 'w', encoding='utf-8-sig', newline='') as fh:
        w = csv.writer(fh)
        w.writerow(['File', 'Type', 'Source', 'Owner', 'Permission', 'Description', 'Size', 'Orientation', 'Used in'])
        w.writerows(rows)
    print(len(rows), 'images')


if __name__ == '__main__':
    main()
