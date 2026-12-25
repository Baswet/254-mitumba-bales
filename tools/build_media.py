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
TT = 'https://www.tiktok.com/@254mitumbabales/video/'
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
 ('bales-hoodies-close','products','1331944765614128','Bales of hooded sweatshirts with their printed 45 kg bale tags',(0,.45,1,1)),
 ('bales-children-close','products','1331944758947462','Bales of children\u2019s sweatshirts in our store',(0,.02,1,.53)),
 ('bales-men-shirts-close','products','1331944745614130','Bale of men\u2019s cotton shirts with its printed bale tag',(0,.47,1,1)),
 ('bales-household-close','products','1331944755614129','Tall stacks of household bales in our store',(0,.17,1,1)),
 ('bales-roundneck-close','products','1331944782280793','Stacked bales of round-neck T-shirts',(0,.02,1,.56)),
 ('bale-crop-tops-close','products','1564209489054320','Crop tops bale with its printed bale tag',(.12,.545,.9,.765)),
 ('bale-flannel-close','products','1564209522387650','Bale of men\u2019s flannel shirts with its printed bale tag',(.02,.555,.84,.775)),
]
CLIENT += [
 # merchandise only: our shoes on a plain background (tools/build_studio.py) and parts of our photos without hands
 ('kids-canvas-check-studio','products','1432051428936794','Checked kids canvas shoes on a cream background',None),
 ('kids-canvas-blue-studio','products','1432051432270127','Blue kids canvas shoes with three straps, on a cream background',None),
 ('kids-canvas-pile','products','1432051428936794','Pile of kids canvas shoes in yellow, green and white',(.64,.5,1,1)),
 ('kids-sneakers-purple-studio','products','1464402052368398','Purple and cream kids high-top sneakers on a cream background',None),
 ('kids-sneakers-pink-studio','products','1464402072368396','Pink kids sneakers on a cream background',None),
 ('kids-sneakers-lilac-studio','products','1464402029035067','Pink and lilac kids high-top sneakers on a cream background',None),
 ('sneakers-pastel-studio','products','1463719009103369','Pastel running shoes on a cream background',None),
 ('sneakers-blue-black-studio','products','1463718995770037','Blue and black sneakers on a cream background',None),
 ('sneakers-yellow-studio','products','1463718992436704','Yellow running shoes on a cream background',None),
 ('sneakers-blue-high-studio','products','1463718985770038','Blue high-top sneakers on a cream background',None),
 ('caps-shelf-top','gallery','1504968101645126','Shelves of caps in many colours',(0,0,1,.37)),
 ('caps-wall-top','gallery','1504968051645131','Long shelves full of caps',(0,.06,1,.49)),
 ('jeans-tagged-close','products','1240314148110524','Blue jeans with their shop tags on',(0,.5,1,1)),
 ('bales-men-shirts-stack','products','1331944745614130','Lower rows of our stacked bales of men\u2019s shirts',(0,.56,1,1)),
 ('jeans-tags-close','products','1450313340443936','Stack of jeans with their labels and tags',(.12,.13,.74,1)),
]
STOCK = [
 ('ladies-stripes-rail','products','https://www.flickr.com/photos/157635012@N07/49174902563','Striped blouses and shirts on a shop rail','Artem Beliaikin'),
 ('tshirts-corners','products','https://www.rawpixel.com/image/5975415','Folded T-shirts in seven colours, seen from above','rawpixel'),
 ('tshirts-stack','products','https://www.rawpixel.com/image/11515763','Stack of folded T-shirts','rawpixel'),
 ('girls-dresses-sun','products','https://www.rawpixel.com/image/5921684','Pink, white and yellow girls\u2019 dresses on a washing line','rawpixel'),
 ('backpack-grey','products','https://www.flickr.com/photos/76696276@N00/48283093902','Dark grey roll-top backpack','mkniebes'),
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
 ('trackpants-three','products','https://unsplash.com/photos/pcUwRAJX5es','Three pairs of drawstring trackpants laid flat','@blueeyeaa'),
 ('skirts-rail','products','https://unsplash.com/photos/ojZ4wJNUM5w','Long rail of clothes in many colours','@fujiphilm'),
 ('ladies-tops-rail','products','https://unsplash.com/photos/dlxLGIy-2VU','Ladies\u2019 tops hanging from a branch rail','@priscilladupreez'),
 ('shirt-cotton-collars','products','https://unsplash.com/photos/kY8hmUQV9Ek','Three cotton shirts on wooden hangers','@nimblemade'),
 ('shirts-mixed-rail','products','https://unsplash.com/photos/5DLBoEX99Cs','Mixed shirts hanging close together','@nickdepartee'),
 ('shirts-cotton-folded','products','https://unsplash.com/photos/BKYeLLB1OxI','Three folded cotton shirts','@nimblemade'),
 ('shirts-cotton-rail','products','https://unsplash.com/photos/NPPNHZK1U0s','Rail of men\u2019s cotton shirts in blue, white and stripes','@waldemarbrandt67w'),
 ('beach-shorts-yellow','products','https://unsplash.com/photos/4R0bv6aa6DA','Man in printed yellow beach shorts by a painted wall','Kristino Boxers'),
 ('beach-shorts-floral','products','https://unsplash.com/photos/iG4idS0dTSE','Man in floral print beach shorts by the water','Joshua Duneebon'),
 ('sweatshorts-flat','products','https://unsplash.com/photos/CIPgEBCE1oI','Two pairs of plain drawstring shorts laid flat','Tian Dayong'),
 ('sweatshorts-man','products','https://unsplash.com/photos/AhGIGeYoaNc','Man in a grey sweatshirt and brown shorts by the rocks','Jay Mullings'),
 ('shorts-hangers','products','https://unsplash.com/photos/A8nR5I0dF2E','Row of light shorts clipped to hangers','Pew Nguyen'),
 ('shorts-denim-flat','products','https://unsplash.com/photos/Hd4nlxLgIbA','Light blue denim shorts laid flat','Engin Akyurt'),
 ('skirt-tweed','products','https://unsplash.com/photos/8Ptqsbl_saQ','Woman in a checked tweed skirt and black blazer','Vladimir Yelizarov'),
 ('wide-leg-street','products','https://unsplash.com/photos/tgj1s1MFkjs','Woman in black wide-leg trousers on a palm-lined street','Ufoma Ojo'),
 ('wide-leg-seated','products','https://unsplash.com/photos/LQygqruOZqk','Woman seated outdoors in flowing black trousers','Olumide Adekunle'),
 ('crop-top-orange','products','https://unsplash.com/photos/mAk39vUpYQ8','Smiling woman in an orange crop top and jeans','Olufemi Tolowoetan'),
 ('crop-top-navy','products','https://unsplash.com/photos/f6HbVnGtNnY','Woman in a navy top and a bright African print skirt','Leon Elldot'),
 ('crop-top-lilac','products','https://unsplash.com/photos/kxhXxfrgRao','Lilac crop top laid flat beside black shorts','Florencia Simonini'),
 ('bodysuit-dancer','products','https://unsplash.com/photos/5DZqVPODNzI','Dancer in a black long-sleeved bodysuit','Jadon Johnson'),
 ('top-one-shoulder','products','https://unsplash.com/photos/4D6L0akomk4','Woman in a black one-shoulder top','Dwayne Joe'),
 ('dungarees-blue-wall','products','https://unsplash.com/photos/iW5IKPjJYRs','Woman in light denim dungarees against a turquoise wall','Mike Von'),
 ('dungarees-dress','products','https://unsplash.com/photos/Dr7uLPmYYhI','Woman in bright blue denim dungarees','Marlon Alves'),
 ('trackpants-rail','products','https://unsplash.com/photos/xFFQ5B0Bojg','Rail of blue trackpants with side stripes','Eric Prouzet'),
 ('child-hoodie','products','https://unsplash.com/photos/n5nG4fcT0ZI','Smiling child in a patterned hoodie','Lyrax Vincent'),
 ('backpack-held','products','https://unsplash.com/photos/8TSqJoI-NVs','Black backpack held up by its top handle','Luis Quintero'),
 ('backpack-black','products','https://unsplash.com/photos/a-k2PQJ4_4U','Black backpack with a large front pocket','Wiser by the Mile'),
 ('man-tshirt-blue','products','https://unsplash.com/photos/bVCWLIDoQCY','Man in a printed black T-shirt and sunglasses','DJ Tears PLK'),
 ('man-green-hoodie','categories','https://unsplash.com/photos/Hmg8hRqQMKo','Smiling man in a dark green hoodie and orange beanie','Dalton Smith'),
 ('kids-yellow','categories','https://unsplash.com/photos/54VE0-oytqo','Two children in printed T-shirts on a yellow background','My Networking Apparel'),
 ('woman-rainbow-dress','categories','https://unsplash.com/photos/ttSRjiYG_WM','Smiling woman with long braids in a bright striped dress','Batel Studio'),
 ('woman-print-dress','categories','https://unsplash.com/photos/C8Q_zR8PDlA','Woman in a pink and turquoise print dress','Leon Elldot'),
 ('shopper-jacket-rail','categories','https://unsplash.com/photos/CG77WIwFipw','Shopper choosing jackets from a clothes rail','Shalom Ejiofor'),
 ('girl-striped-dress','categories','https://unsplash.com/photos/-4-lqQpKeBY','Little girl in a striped summer dress','Sipho Ngondo'),
 ('woman-yellow-top','categories','https://unsplash.com/photos/sk-5bajMuRo','Woman in a ruffled yellow top against a red wall','Melvin Ankrah'),
]
# Licences that ask for a visible credit. Everything else in STOCK is under the Unsplash License.
CREDIT = {}
# Close crops of our own photos: the part without the story caption. The full photo stays in media-originals/.
FROM = {n + '-close': n for n in ('bales-hoodies', 'bales-children', 'bales-men-shirts', 'bales-household', 'bales-roundneck', 'bale-crop-tops', 'bale-flannel')}
FROM.update({'jeans-tagged-close': 'jeans-tagged-rows', 'bales-men-shirts-stack': 'bales-men-shirts', 'caps-shelf-top': 'caps-shelf', 'caps-wall-top': 'caps-wall-white', 'jeans-tags-close': 'jeans-stack-tags', 'kids-canvas-pile': 'kids-canvas-check'})
STOCK_CROP = {'school-bags-shop': (0, 0, 1, .47), 'backpack-wall': (0, 0, 1, .44), 'sweatshorts-flat': (.28, .15, .75, .95), 'shorts-denim-flat': (.1, 0, .9, 1), 'beach-shorts-floral': (0, .3, 1, 1), 'top-one-shoulder': (0, .05, 1, 1)}


# Background taken away by hand from our own photos above. The .webp files are the originals.
CUTOUTS = {n: n for n in ['sneakers-blue-hand', 'kids-jeans-pink', 'sneakers-maroon-hand', 'kids-sneakers-pink']}
# cut-outs for the banners (data/banners.js): file -> the photo it was cut from
CUTOUTS.update({'ad-sneakers-pastel': 'sneakers-pastel', 'ad-sneakers-blue': 'sneakers-blue-black', 'ad-kids-lilac': 'kids-sneakers-lilac', 'ad-kids-purple': 'kids-sneakers-purple', 'ad-jacket-green': 'college-jacket-green', 'ad-jacket-orange': 'denim-jackets-orange', 'ad-kids-jeans': 'kids-jeans-light', 'ad-jeans-blue': 'jeans-blue-hanging', 'ad-bale': 'bale-fleece-pajamas'})


# Single pictures taken from our own bale videos (media-originals/stills/), cropped past captions and hands. The website
# says so beside each one. True = shown on a similar bale, not the one in the video.
STILLS = [
 ('v-ladies-jeans-blue', '7714208590004751623', 'Ladies’ jeans in light blue, dark blue, grey and brown, each in its wrapper', False),
 ('v-ladies-jeans-black', '7714208590004751623', 'Black jeans beside a brown pair, tags on', True),
 ('v-kids-jeans-rows', '7714203396344990984', 'Rows of children’s jeans and denim shorts with shop tags', False),
 ('v-kids-tshirts-bale', '7712842456835935495', 'Opened bale of bright children’s T-shirts', False),
 ('v-kids-tshirts-open', '7712842456835935495', 'Yellow, pink and blue children’s T-shirts packed in the bale', False),
 ('v-kids-tees-close', '7712842456835935495', 'Children’s T-shirts in green, grey, orange and blue, close up', True),
 ('v-kids-mix-lobster', '7711785047791029511', 'Child’s mint top with a checked crab', True),
 ('v-kids-mix-open', '7711785047791029511', 'Mixed children’s clothes on an opened bale', True),
 ('v-kids-mix-purple', '7711785047791029511', 'Child’s printed top, shorts and vests, close up', True),
 ('v-babylight-shirt', '7719479493320101172', 'Child’s printed blue shirt on top of more shirts', False),
 ('v-babylight-shorts', '7719479493320101172', 'Child’s orange checked shorts on a pile', False),
 ('v-girls-dress-peach', '7719979962513542408', 'Girls’ peach party dress on a hanger', False),
 ('v-girls-dress-blue', '7719979962513542408', 'Girls’ blue dress with a butterfly skirt', False),
 ('v-girls-dress-lace', '7719979962513542408', 'Girls’ pink lace dress, close up', False),
 ('v-kids-fleece-green', '7717395456455691538', 'Child’s green and cream fleece jacket on a pile', False),
 ('v-kids-fleece-brown', '7717395456455691538', 'Child’s golden fleece jacket with a hood', True),
 ('v-fleece-close', '7717395456455691538', 'Brown and white fleece with a hood, close up', True),
 ('v-dress-floral', '7717384869130620168', 'Violet twist-front dress on a stand', False),
 ('v-puff-olive', '7716620857031871762', 'Olive padded jacket with a hood', False),
 ('v-puff-fila', '7716620857031871762', 'Blue, red and white sports jacket on a pile of jackets', False),
 ('v-schoolbags-green', '7719901798286265608', 'Blue and orange backpack in front of a pile of bags', False),
 ('v-schoolbags-wall', '7722177662231498002', 'Purple, green and spotted school backpacks', False),
 ('v-superdress-bale2', '7712789922737835282', 'Opened bale of printed ladies’ dresses', False),
 ('v-superdress-blue', '7710295550133882120', 'Long blue evening dress on a stand', False),
 ('v-superdress-lilac', '7710295550133882120', 'Lilac ruffled dress on a stand', False),
 ('v-creme-tees-stack', '7709558532705651976', 'Shelves of folded T-shirts with printed ones on top', False),
 ('v-sweatshorts-start', '7710164967038684424', 'Sweatshorts in black, brown, purple and green, laid in a row', False),
 ('v-sweatshorts-low', '7710164967038684424', 'Sweatshorts fabric in grey, green and beige, close up', False),
 ('v-beach-pile2', '7708815560682835218', 'Floral beach shorts in an opened bale', False),
 ('v-beach-pile1', '7708815560682835218', 'Patchwork-print beach shorts in the bale', False),
 ('v-beach-pile3', '7708815560682835218', 'Blue leaf-print beach shorts in the bale', False),
 ('v-superbaby-lilac', '7701039253958020360', 'Baby clothes in blue stripes and green, close up', False),
 ('v-superbaby-stack', '7701039253958020360', 'Pink and red baby clothes stacked in the hand-sorted pile', False),
 ('v-hawaii-white', '7719965666589035784', 'White Hawaii shirt with black flowers on a hanger', False),
 ('v-cotton-navy', '7717656149834714369', 'Navy and white patterned cotton shirt', False),
 ('v-cotton-blue', '7717656149834714369', 'Blue short-sleeved cotton shirt', True),
 ('v-cotton-pink', '7717656149834714369', 'Pink checked cotton shirt', True),
 ('v-shirt-pink', '7717656149834714369', 'Pink checked button-down shirt, close up', True),
 ('v-designer-plaid', '7717739042711850258', 'Navy padded jacket laid on more jackets', False),
 ('v-designer-tee-ck', '7719985311706533127', 'Black printed T-shirt on a hanger', False),
 ('v-trackpants-blue', '7701433590042660114', 'Black track pants with side stripes', False),
 ('v-crop-red', '7716898961361030418', 'Red spotted crop top and a leopard-print top on stands', False),
 ('v-bodysuit-pink', '7711392116819217672', 'Pink long-sleeved bodysuit on more bodysuits', False),
 ('v-bodysuit-green', '7711392116819217672', 'Green patterned bodysuit on a pile of bodysuits', False),
 ('v-bodysuit-brown', '7711392116819217672', 'Brown bodysuit with pink and patterned ones underneath', False),
 ('v-skirts-print', '7711308970987621650', 'Two printed skirts on stands', False),
 ('v-skirts-stripe', '7711308970987621650', 'Pleated striped skirt and a wave-print skirt on stands', False),
 ('v-palazzo-open', '7702083373937806600', 'Opened bale of printed palazzo pants', False),
 ('v-palazzo-close', '7702083373937806600', 'Palazzo pants in striped, spotted and floral prints, close up', False),
 ('v-palazzo-stripe', '7702083373937806600', 'Striped palazzo pants at the top of an opened bale', False),
 ('v-ladies-top-red', '7706848216427384071', 'Red ladies’ top on a stand', False),
 ('v-blouse-print', '7706848216427384071', 'Brown patterned blouse on a stand', True),
 ('v-blouse-pink', '7706848216427384071', 'Pale pink textured blouse on a stand', True),
 ('v-boys-shirts', '7712782246708595975', 'Clear bale of boys’ shirts in checks and plain colours', False),
 ('v-check-shirts', '7712782246708595975', 'Checked shirts showing through a clear bale', True),
 ('v-thrift-floral', '7722138047827152136', 'White floral dress on a stand', False),
 ('v-thrift-blue', '7722138047827152136', 'Blue floral dress on a stand', False),
 ('v-bags-floor', '7722175017416428807', 'School backpacks spread out on a rug', False),
 ('v-bags-floor2', '7722175017416428807', 'Black backpacks and sports bags laid out together', False),
 ('v-bag-mini', '7719901798286265608', 'Small printed backpack in front of a pile of bags', True),
 ('v-newera-stack', '7719588631748300050', 'Long row of caps in many colours', False),
 ('v-newera-red', '7719588631748300050', 'Orange, green and red caps, close up', False),
 ('v-mixed-tee-grey', '7717650928341388550', 'Grey T-shirt with a striped chest, laid on more T-shirts', False),
 ('v-round-box', '7717003744650546439', 'Folded round-neck T-shirts packed in a box', False),
 ('v-round-flame', '7717003744650546439', 'Flame print on a round-neck T-shirt, close up', False),
 ('v-backpacks-pile', '7717007406894714119', 'Pile of outdoor backpacks', False),
 ('v-shorts-white', '7716997797127474440', 'White cargo shorts on a pile of shorts', False),
 ('v-dungarees-dark', '7716887770798607634', 'Dark blue denim dungarees laid flat', False),
 ('v-dungarees-blue', '7716887770798607634', 'Blue denim dungarees with a bib pocket', False),
 ('v-dungarees-leg', '7716887770798607634', 'Legs of blue denim dungarees, close up', False),
 ('v-caps-pile', '7716658293719977268', 'Heap of mixed caps', False),
 ('v-caps-close', '7716658293719977268', 'Mixed caps in blue, black and green, close up', False),
 ('v-socks-rack', '7722177662231498002', 'Packs of socks hanging in a shop', True),
 ('v-romper-fox', '7699915286014692615', 'Baby’s hooded romper in peach and white', False),
 ('v-romper-red', '7699915286014692615', 'Baby’s red and white hooded romper', False),
 ('v-romper-panda', '7699915286014692615', 'Baby’s black and white romper', False),
]
# Our own drawings, for a bale with no photo of the clothes. The website labels them "Drawing".
DRAWN = [('capri-drawing', 'Drawing of three-quarter trousers on a rail'), ('capri-drawing-close', 'Drawing of three-quarter trousers, close up')]
STOCK += [
 ('plaid-shirt', 'products', 'https://stocksnap.io/photo/QQVT4TRECF', 'Red and blue checked flannel shirt', 'StockSnap'),
 ('handbag-floral', 'products', 'https://stocksnap.io/photo/ZUHVDUIUWN', 'Black floral handbag', 'StockSnap'),
 ('blankets-shelf', 'products', 'https://stocksnap.io/photo/6G6F0R60R3', 'Folded blankets and towels on a shelf', 'StockSnap'),
 ('socks-knit', 'products', 'https://stocksnap.io/photo/TFRHSVS7NL', 'Pair of striped knitted socks', 'StockSnap'),
 ('shirts-folded-table', 'products', 'https://stocksnap.io/photo/TS7R6391UQ', 'Folded men’s shirts on a table', 'StockSnap'),
 ('tshirts-hangers', 'products', 'https://stocksnap.io/photo/DDAA823B04', 'T-shirts on wooden hangers', 'StockSnap'),
 ('bed-white', 'products', 'https://stocksnap.io/photo/OJLOIYVJ9B', 'Bed made with white sheets and pillows', 'StockSnap'),
 ('jeans-front', 'products', 'https://stocksnap.io/photo/UNVCFEO2HD', 'Front of blue jeans, close up', 'StockSnap'),
 ('jeans-row', 'products', 'https://stocksnap.io/photo/QBSVGRFT2Y', 'Row of blue jeans, close up', 'StockSnap'),
 ('jeans-pocket', 'products', 'https://stocksnap.io/photo/VM5QPG2JT1', 'Stitching on a jeans pocket, close up', 'StockSnap'),
]
STOCK_CROP.update({'plaid-shirt': (0.52, 0.1, 1, 0.85), 'handbag-floral': (0, 0.2, 1, 0.9), 'shirts-folded-table': (0, 0.45, 1, 1), 'tshirts-hangers': (0, 0.17, 1, 1)})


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
            [(n, d, 'stock', s, a, STOCK_CROP.get(n), o) for n, d, s, a, o in STOCK] + \
            [(n, 'stills', 'stills', TT + v, a, None, '254 Mitumba Bales (own TikTok video)') for n, v, a, _ in STILLS] + \
            [(n, 'stills', 'stills', 'tools/build_media.py', a, None, 'Drawn for this website') for n, a in DRAWN]
    similar = {n for n, _, _, s in STILLS if s}
    for name, folder, kind, src, alt, crop, owner in items:
        f = glob.glob(os.path.join(ROOT, 'media-originals', kind, FROM.get(name, name) + '.*'))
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
        media[name] = {'dir': folder, 'w': im.width, 'h': im.height, 'sizes': sizes, 'alt': alt, **({'stock': owner} if kind == 'stock' else {}), **({'drawn': True} if 'drawing' in name else {'still': True} if kind == 'stills' else {}), **({'similar': True} if name in similar else {}), **({'credit': [owner, *CREDIT[name], src]} if name in CREDIT else {})}
        rows.append([f'assets/images/{folder}/{name}-*.webp', 'photo', src, owner,
                     'B: client-owned, awaiting approval' if kind == 'client' else 'Own drawing' if 'drawing' in name else 'Client video, use authorised by the client’s developer' if kind == 'stills' else f'{CREDIT[name][0]} (credit shown on the page)' if name in CREDIT else 'CC0 (public domain)' if 'unsplash.com' not in src else 'Unsplash License (free commercial use)',
                     alt, f'{im.width}x{im.height}', 'portrait' if im.height > im.width else 'landscape' if im.width > im.height else 'square', used_in(name)])
    for name, source in CUTOUTS.items():
        src = next(r for r in rows if r[0].endswith(f'/{source}-*.webp'))
        im = Image.open(os.path.join(ROOT, 'assets/images/cutouts', name + '.webp'))
        rows.append([f'assets/images/cutouts/{name}.webp', 'photo', src[2], src[3] + ', background removed', src[4], src[5],
                     f'{im.width}x{im.height}', 'portrait' if im.height > im.width else 'landscape', 'data/banners.js' if name.startswith('ad-') else 'data/cutouts.js; pages/new-arrivals.js'])
    # cut-out used on its own, with no matching full photo on the site
    rows.append(['assets/images/cutouts/man-dinner-jacket.webp', 'photo', 'https://web.facebook.com/photo/?fbid=1380851834056754', '254 Mitumba Bales (own Facebook page), background removed', 'B: client-owned, awaiting approval', 'Man in a black dinner jacket and bow tie', '900x1337', 'portrait', 'data/cutouts.js; pages/about.js'])
    with open(os.path.join(ROOT, 'assets/js/data/media.js'), 'w', encoding='utf8', newline='\n') as fh:
        fh.write('// Generated by tools/build_media.py. Do not edit by hand.\nimport { PHOTOS } from "./edits.js";\nexport const MEDIA = ' + json.dumps(media, ensure_ascii=False, indent=1) + ';\nObject.assign(MEDIA, PHOTOS); // photos added in the bale editor\n')
    with open(os.path.join(ROOT, 'docs/media-register.csv'), 'w', encoding='utf-8-sig', newline='') as fh:
        w = csv.writer(fh)
        w.writerow(['File', 'Type', 'Source', 'Owner', 'Permission', 'Description', 'Size', 'Orientation', 'Used in'])
        w.writerows(rows)
    print(len(rows), 'images')


if __name__ == '__main__':
    main()
