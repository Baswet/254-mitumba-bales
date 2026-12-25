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
 ('bennar-beside-bale','warehouse','792564152885528','Bennar of 254 Mitumba Bales seated beside a clear bale with the clothes showing inside',None),
 ('bennar-among-bales','warehouse','471264898348790','Bennar of 254 Mitumba Bales sitting among stacked bales',None),
 ('truck-bales-street','warehouse','1595496299258972','Container truck full of bales on a street in Gikomba',None),
 ('dresses-opened-bale','products','1508359081306028','Opened bale of printed dresses with the straps still across it',None),
 ('sneakers-heap-pink','products','1534356398706296','Heap of pink, lilac and blue sneakers',None),
 ('sneakers-heap-red','products','1534355615373041','Red, yellow and blue running shoes piled together',None),
 ('caps-wall-white','gallery','1504968051645131','White cap held up in front of shelves of caps',None),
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
 ('bale-fleece-pajamas','products','1564209535720982','Clear-wrapped bale of fleece pajamas with green straps',(0,.33,1,1)),
 ('bale-flannel','products','1564209522387650','Bale of flannel shirts in the store, with our caption on it',(0,.225,1,.775)),
 ('bale-socks','products','1564209515720984','Clear-wrapped bale of socks',(0,.14,1,1)),
 ('bale-children-medium','products','1564209509054318','Children\u2019s medium bale with its printed bale tag',(0,.53,1,1)),
 ('bale-ladies-tops','products','1564209502387652','Ladies\u2019 tops bale with its pink bale tag',(0,.575,1,1)),
 ('bale-capri','products','1564209495720986','Clear-wrapped bale of capri pants',(0,.2,1,1)),
 ('bale-crop-tops','products','1564209489054320','Crop tops bale with its bale tag, in our store',(0,.23,1,.765)),
 ('college-jackets-rail','products','1413852947423309','Lime green college jacket at the front of a full rail',None),
 ('college-jackets-rail-2','products','1413852944089976','Rail of college jackets seen from the side, green one in front',None),
 ('college-jersey-2020','products','1413852937423310','Grey college top with 2020 on the front, on a rail',None),
 ('bales-roundneck','products','1331944782280793','Stacked round-neck T-shirt bales, with our caption on them',None),
 ('kids-fleece-close','products','1391712349637369','Grey children\u2019s fleece piece on a rail',None),
 ('kids-fleece-rail','products','1391712342970703','Rail of animal-print children\u2019s fleece pieces',None),
 ('kids-sneakers-purple','products','1464402052368398','Purple and cream kids high-top sneakers in one hand',None),
 ('kids-sneakers-blue','products','1464402039035066','Blue and white kids high-top sneakers in one hand',None),
 ('kids-sneakers-lilac','products','1464402029035067','Pink and lilac kids high-top sneakers in one hand',None),
 ('kids-canvas-check','products','1432051428936794','Checked kids canvas shoes in front of a pile of pairs',None),
 ('ladies-knit-top','products','1419155793559691','Purple knitted top on a hanger with its tag on',None),
 ('jackets-rail','products','1419155786893025','Rail of knitwear and jackets seen from the side',None),
 ('bomber-rust-rail','products','1419155780226359','Rust satin jacket at the front of a rail',None),
 ('sneakers-pastel','products','1463719009103369','Pastel running shoes in one hand',None),
 ('sneakers-blue-black','products','1463718995770037','Blue and black sneakers in one hand',None),
 ('sneakers-yellow','products','1463718992436704','Yellow sneakers in one hand',None),
 ('bedding-orange','products','1480844167390853','Folded bedding with orange and green leaves',None),
 ('bedding-yellow','products','1480844074057529','Folded yellow and leaf-print bedding',None),
 ('bales-green-strap','warehouse','1477674194374517','Colourful bales strapped in green, with their bale tags',None),
 ('bales-green-strap-2','warehouse','1477674181041185','Close view of bales strapped in green, with their bale tags',None),
 ('sweatshirt-black-mustard','products','1430353242439946','Black and mustard sweatshirts at the front of a rail',None),
 ('sweatshirts-rail-2','products','1430353239106613','Rail of sweatshirts, mustard one in front',None),
 ('jeans-stack-tags','products','1450313340443936','Stack of jeans with the shop tags still on',None),
 ('denim-rail-hand','products','1432981332177137','Hand going through a rail of denim and corduroy',None),
]
STOCK = [
 ('backpack-wall','categories','https://unsplash.com/photos/lBrrNzqb-zQ','Wall of colourful backpacks','@aliyaghoubi1'),
 ('denim-trio','categories','https://unsplash.com/photos/fi54LXMIdHI','Three friends in full denim outfits','Dwayne joe (@spliff_dj_joe)'),
 ('market-denim','categories','https://unsplash.com/photos/XlKAu2sSpic','Two people holding up denim and wool jackets to choose from','@bienarts14'),
 ('palm-shirt','categories','https://unsplash.com/photos/yIFLUYV-3eY','Person in a palm-print shirt and ripped jeans','@lens_of_verny'),
 ('model-floral-dress-cutout','categories','https://unsplash.com/photos/kOLwfl9Vrf4','Woman in a floral print dress and matching gloves','Janay Peters (@jpetersbydesign), background removed'),
 ('orange-jacket','categories','https://unsplash.com/photos/yjwehHiMGpg','Woman in an orange jacket and green velvet trousers','@xtrovarts'),
 ('baby-onesies-rail','products','https://unsplash.com/photos/x5VhI538fII','Pink, white and turquoise baby clothes on small hangers','@jax969'),
 ('baby-knits-pile','products','https://unsplash.com/photos/yLjt4hIGxMo','Pile of rolled blue and white baby clothes','@enginakyurt'),
 ('baby-bodysuit-flat','products','https://unsplash.com/photos/PKdcZz-o6bw','Plain white baby bodysuit laid flat with a teddy bear','@mediamodifier'),
 ('baby-drawer','products','https://unsplash.com/photos/WehWCyU0pWI','Drawer of neatly folded baby clothes','@carrieallenllc'),
 ('baby-onesies-shelf','products','https://unsplash.com/photos/wFHaSqNxHm4','Baby bodysuits hanging above a shelf of small shoes','@jax969'),
 ('baby-hangers-white','products','https://unsplash.com/photos/Cbe9I1QDxJo','White patterned baby clothes on wooden hangers','@ubyyanes'),
 ('girls-dress-blue','products','https://unsplash.com/photos/r5InUh19EkY','Blue floral girls\u2019 dress on a hanger','@achionetti'),
 ('girls-dresses-rail','products','https://unsplash.com/photos/ccVT-q6mJ4s','Shop rail full of girls\u2019 dresses','unsplash'),
 ('girls-dress-pink','products','https://unsplash.com/photos/OdyrADwSYTU','Pink printed girls\u2019 dress on a hanger','@pedrotheartist'),
 ('girls-dresses-line','products','https://unsplash.com/photos/LcZmlsZlVZA','Three dresses hanging outdoors on a line','@fujiphilm'),
 ('tshirts-kids-folded','products','https://unsplash.com/photos/PmrxeQ-wUyY','Stacks of folded T-shirts in bright colours','@ariane_977'),
 ('tshirts-rainbow','products','https://unsplash.com/photos/hWdzH8YY8kk','T-shirts on hangers from green to yellow','@greg_rosenke'),
 ('puffer-yellow','products','https://unsplash.com/photos/YLlHRL4oxuA','Mustard puffer jacket hanging up','@thomholmes'),
 ('puffer-rail','products','https://unsplash.com/photos/oEoe-qfymZQ','Rail of puffer jackets at a market','@markusspiske'),
 ('school-bag-green','products','https://unsplash.com/photos/GWzW-NVmSPY','Pale green backpack against a plain wall','@rachjl'),
 ('school-bags-shop','products','https://unsplash.com/photos/LOHVPimQg5A','Shop wall hung with backpacks','@joeir'),
 ('tshirts-flat-five','products','https://unsplash.com/photos/tWOz2_EK5EQ','Folded T-shirts in red, white, black, navy and yellow','@mohammadsalman'),
 ('tshirts-mono-rail','products','https://unsplash.com/photos/h9PloDS-r_U','Black and white T-shirts on a rail','@420fourtwoo'),
 ('tshirts-stack-hand','products','https://unsplash.com/photos/998DibZwpIc','Hand holding a stack of folded T-shirts','@towfiqu999999'),
 ('tshirts-print-rail','products','https://unsplash.com/photos/eAUE_FmclYE','Rail of black printed T-shirts','@barncreative'),
 ('tshirts-seven-rail','products','https://unsplash.com/photos/IZDEH8Qd7Cg','Seven coloured tops on a white rail','@bennieray'),
 ('sweatshorts-red','products','https://unsplash.com/photos/aZaRF-NlsaE','Red drawstring sweatshorts being worn','@jornadaprodutora'),
 ('shorts-red-plain','products','https://unsplash.com/photos/hgUYYUY86Ak','Red casual shorts being worn','@enginakyurt'),
 ('beach-shorts-blue','products','https://unsplash.com/photos/BGmVdP6thkU','Bright blue beach shorts and a volleyball','@tamarabellis'),
 ('beach-shorts-stripe','products','https://unsplash.com/photos/7km_eNGl_qA','Man in striped board shorts outdoors','@kristinoboxers'),
 ('trackpants-three','products','https://unsplash.com/photos/pcUwRAJX5es','Three pairs of drawstring trackpants laid flat','@blueeyeaa'),
 ('trackpants-stripe','products','https://unsplash.com/photos/nyW9tx5YB6Q','Pale green trackpants with a black side stripe','@ksbphotography'),
 ('crop-top-blue','products','https://unsplash.com/photos/44K06rfpkiA','Pale blue ribbed crop top being worn','@enginakyurt'),
 ('crop-top-button','products','https://unsplash.com/photos/Rpu1S1mmaxk','White buttoned crop top being worn','@enginakyurt'),
 ('bodysuit-black','products','https://unsplash.com/photos/Mii2BAuPADw','Black long-sleeved bodysuit being worn','@martz90'),
 ('skirt-black','products','https://unsplash.com/photos/O8wizgLm8iE','Black flared skirt being worn','@enginakyurt'),
 ('skirt-pleated','products','https://unsplash.com/photos/4mLKBKMPoHo','Dark pleated skirt in motion','@vickyworld'),
 ('skirts-rail','products','https://unsplash.com/photos/ojZ4wJNUM5w','Long rail of clothes in many colours','@fujiphilm'),
 ('palazzo-print','products','https://unsplash.com/photos/IqOGH96bh1s','Wide printed palazzo pants in orange and green','@enginakyurt'),
 ('palazzo-green','products','https://unsplash.com/photos/moEtNGG8tM4','Woman in wide green palazzo pants','@lauraaoliveira'),
 ('ladies-tops-rail','products','https://unsplash.com/photos/dlxLGIy-2VU','Ladies\u2019 tops hanging from a branch rail','@priscilladupreez'),
 ('shirt-cotton-collars','products','https://unsplash.com/photos/kY8hmUQV9Ek','Three cotton shirts on wooden hangers','@nimblemade'),
 ('shirts-mixed-rail','products','https://unsplash.com/photos/5DLBoEX99Cs','Mixed shirts hanging close together','@nickdepartee'),
 ('shirts-cotton-folded','products','https://unsplash.com/photos/BKYeLLB1OxI','Three folded cotton shirts','@nimblemade'),
 ('shirts-cotton-rail','products','https://unsplash.com/photos/NPPNHZK1U0s','Rail of men\u2019s cotton shirts in blue, white and stripes','@waldemarbrandt67w'),
 ('hoodie-grey-back','products','https://unsplash.com/photos/epSAr5fRNAs','Back of a grey printed hoodie','@josefholz'),
]
STOCK.append(('bodysuit-white-puff','products','https://commons.wikimedia.org/wiki/File:Folk_like_shirt_bodysuit_with_short_puffed_sleeves_in_white.jpg','White bodysuit with short puffed sleeves','Tobias ToMar Maier'))
# Licences that ask for a visible credit. Everything else in STOCK is under the Unsplash License.
CREDIT = {'bodysuit-white-puff': ('CC BY-SA 3.0, cropped', 'https://creativecommons.org/licenses/by-sa/3.0/')}
STOCK_CROP = {'backpack-wall': (0, 0, 1, .44), 'bodysuit-white-puff': (0, .05, 1, .66)}


# Background taken away by hand from our own photos above. The .webp files are the originals.
CUTOUTS = {n: n for n in ['sneakers-blue-hand', 'kids-jeans-pink', 'sneakers-maroon-hand', 'kids-sneakers-pink']}
# cut-outs for the banners (data/banners.js): file -> the photo it was cut from
CUTOUTS.update({'ad-sneakers-pastel': 'sneakers-pastel', 'ad-sneakers-blue': 'sneakers-blue-black', 'ad-kids-lilac': 'kids-sneakers-lilac', 'ad-kids-purple': 'kids-sneakers-purple', 'ad-jacket-green': 'college-jacket-green', 'ad-jacket-orange': 'denim-jackets-orange', 'ad-kids-jeans': 'kids-jeans-light', 'ad-jeans-blue': 'jeans-blue-hanging', 'ad-bale': 'bale-fleece-pajamas'})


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
        for w in (400, 800, im.width) if im.mode == 'RGBA' or name == 'bennar-beside-bale' else WIDTHS:
            if w > im.width:
                continue
            p = os.path.join(out, f'{name}-{w}.webp')
            if not os.path.exists(p):
                im.resize((w, round(im.height * w / im.width)), Image.LANCZOS).save(p, quality=70 if w > 400 else 72, method=5)
            sizes.append(w)
        media[name] = {'dir': folder, 'w': im.width, 'h': im.height, 'sizes': sizes, 'alt': alt, **({'stock': owner} if kind == 'stock' else {}), **({'credit': [owner, *CREDIT[name], src]} if name in CREDIT else {})}
        rows.append([f'assets/images/{folder}/{name}-*.webp', 'photo', src, owner,
                     'B: client-owned, awaiting approval' if kind == 'client' else f'{CREDIT[name][0]} (credit shown on the page)' if name in CREDIT else 'Unsplash License (free commercial use)',
                     alt, f'{im.width}x{im.height}', 'portrait' if im.height > im.width else 'landscape' if im.width > im.height else 'square', used_in(name)])
    for name, source in CUTOUTS.items():
        src = next(r for r in rows if r[0].endswith(f'/{source}-*.webp'))
        im = Image.open(os.path.join(ROOT, 'assets/images/cutouts', name + '.webp'))
        rows.append([f'assets/images/cutouts/{name}.webp', 'photo', src[2], src[3] + ', background removed', src[4], src[5],
                     f'{im.width}x{im.height}', 'portrait' if im.height > im.width else 'landscape', 'data/banners.js' if name.startswith('ad-') else 'data/cutouts.js; pages/new-arrivals.js'])
    # cut-out used on its own, with no matching full photo on the site
    rows.append(['assets/images/cutouts/man-dinner-jacket.webp', 'photo', 'https://web.facebook.com/photo/?fbid=1380851834056754', '254 Mitumba Bales (own Facebook page), background removed', 'B: client-owned, awaiting approval', 'Man in a black dinner jacket and bow tie', '900x1337', 'portrait', 'data/cutouts.js; pages/about.js'])
    with open(os.path.join(ROOT, 'assets/js/data/media.js'), 'w', encoding='utf8', newline='\n') as fh:
        fh.write('// Generated by tools/build_media.py. Do not edit by hand.\nexport const MEDIA = ' + json.dumps(media, ensure_ascii=False, indent=1) + ';\n')
    with open(os.path.join(ROOT, 'docs/media-register.csv'), 'w', encoding='utf-8-sig', newline='') as fh:
        w = csv.writer(fh)
        w.writerow(['File', 'Type', 'Source', 'Owner', 'Permission', 'Description', 'Size', 'Orientation', 'Used in'])
        w.writerows(rows)
    print(len(rows), 'images')


if __name__ == '__main__':
    main()
