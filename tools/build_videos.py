"""Makes the web copies of the bale videos.

    python tools/build_videos.py

Reads the files the business downloaded from its own posts in media-originals/videos/ (kept out of Git) and writes
H.264 MP4s to assets/videos/products/<group>/, plus assets/js/data/video-files.js.
  - The closing card TikTok adds to a download is left off. The account name inside the picture stays.
  - Sound: most posts carry somebody else's music, which may be used on TikTok but not on our own website, so those
    copies are silent. Only the posts where the owner is speaking keep their sound.
  - CUT leaves out customers' private chats and other people's telephone numbers.
Needs: pip install imageio-ffmpeg. An existing copy is kept; delete it to make it again.
"""
import json, os, re, subprocess
from concurrent.futures import ThreadPoolExecutor
import imageio_ffmpeg

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
FF = imageio_ffmpeg.get_ffmpeg_exe()
SRC = os.path.join(ROOT, 'media-originals/videos')
OUT = 'assets/videos/products'

# post: (group, file name, what it shows)
V = {
 '7722138047827152136': ('ladies', 'thrift-dresses'), '7717384869130620168': ('ladies', 'premium-dresses'),
 '7712789922737835282': ('ladies', 'dresses-sneak-peek'), '7710295550133882120': ('ladies', 'super-premium-dresses'),
 '7714208590004751623': ('ladies', 'creme-ladies-jeans'), '7716898961361030418': ('ladies', 'crop-tops'),
 '7716887770798607634': ('ladies', 'denim-dungarees'), '7711392116819217672': ('ladies', 'bodysuits'),
 '7711308970987621650': ('ladies', 'mixed-skirts'), '7706848216427384071': ('ladies', 'ladies-tops'),
 '7702083373937806600': ('ladies', 'palazzo-pants'), '7710164967038684424': ('ladies', 'sweatshorts'),
 '7719965666589035784': ('men', 'hawaii-shirts'), '7719985311706533127': ('men', 'designer-tshirts'),
 '7717656149834714369': ('men', 'cotton-shirts'), '7717650928341388550': ('men', 'mixed-tshirts'),
 '7717003744650546439': ('men', 'roundneck-tshirts'), '7716997797127474440': ('men', 'mixed-shorts'),
 '7708815560682835218': ('men', 'beach-shorts'), '7709558532705651976': ('men', 'creme-tshirts'),
 '7701433590042660114': ('men', 'trackpants'), '7717739042711850258': ('men', 'designer-jackets'),
 '7716987038494428434': ('men', 'college-jackets'), '7716620857031871762': ('men', 'puff-jackets'),
 '7702142168084778248': ('men', 'leather-jackets'),
 '7719979962513542408': ('children', 'girls-dresses'), '7717395456455691538': ('children', 'winter-mix'),
 '7714203396344990984': ('children', 'creme-kids-jeans'), '7712897102522682632': ('children', 'kids-jeans-opened'),
 '7712842456835935495': ('children', 'children-tshirts'), '7712782246708595975': ('children', 'boys-shirts'),
 '7711785047791029511': ('children', 'childrens-bales'),
 '7719479493320101172': ('baby', 'babylight'), '7701039253958020360': ('baby', 'super-premium-babylight'),
 '7333659313489104134': ('baby', 'ex-uk-babylight'), '7699915286014692615': ('baby', 'rompers'),
 '7706848238061505810': ('shoes', 'kids-canvas'), '7715019217308798215': ('shoes', 'sneakers-sacks'),
 '7713916035128184082': ('shoes', 'sneakers-close-up'), '7712399451729693959': ('shoes', 'sneakers-in-hand'),
 '7712005185186385159': ('shoes', 'designer-sneakers'), '7713646697825570066': ('shoes', 'kids-sneakers'),
 '7713638427962526983': ('shoes', 'kids-sneakers-pile'), '7706848329837088018': ('shoes', 'sneakers-shelves'),
 '7722175017416428807': ('accessories', 'schoolbags-40'), '7722177662231498002': ('accessories', 'schoolbags-client'),
 '7719901798286265608': ('accessories', 'schoolbags'), '7717007406894714119': ('accessories', 'backpacks'),
 '7719588631748300050': ('accessories', 'new-era-caps'), '7716658293719977268': ('accessories', 'mixed-caps'),
}
SPOKEN = {'7712399451729693959', '7712782246708595975', '7713638427962526983', '7713646697825570066', '7712897102522682632', '7713916035128184082'}
# start, end in seconds
CUT = {'7699915286014692615': (9.9, None), '7717384869130620168': (0, 13.0), '7719479493320101172': (0, 37.4)}
# top part of the picture left off: a reseller's number is written across it
CROP = {'7708815560682835218': 'crop=576:784:0:240'}


def length(f):
    e = subprocess.run([FF, '-i', f], capture_output=True, text=True, errors='ignore').stderr
    h, m, s = re.search(r'Duration: (\d+):(\d+):([\d.]+)', e).groups()
    return int(h) * 3600 + int(m) * 60 + float(s)


def end_card(f, d):
    """Seconds of TikTok's dark closing card, 0 when there is none."""
    r = subprocess.run([FF, '-v', 'error', '-ss', f'{d - 1.2:.2f}', '-i', f, '-frames:v', '1', '-vf', 'scale=9:16,format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
    corners = [r[0], r[8], r[-1], r[-9]]
    return 3.95 if max(corners) < 32 else 0


def one(item):
    i, (group, name) = item
    src, rel = f'{SRC}/{i}.mp4', f'{OUT}/{group}/{name}.mp4'
    out = os.path.join(ROOT, rel)
    if not os.path.exists(out):
        os.makedirs(os.path.dirname(out), exist_ok=True)
        d = length(src)
        a, b = CUT.get(i, (0, None))
        b = b or d - end_card(src, d) - .1
        sound = ['-c:a', 'aac', '-b:a', '80k', '-ac', '1'] if i in SPOKEN else ['-an']
        vf = ['-vf', CROP[i]] if i in CROP else []
        subprocess.run([FF, '-v', 'error', '-y', '-ss', str(a), '-i', src, '-t', f'{b - a:.2f}', *vf, '-c:v', 'libx264', '-preset', 'medium', '-crf', '27',
                        '-maxrate', '900k', '-bufsize', '1800k', '-pix_fmt', 'yuv420p', '-threads', '3', *sound, '-map_metadata', '-1', '-movflags', '+faststart', out], check=True)
    return i, {'file': rel, 'sec': round(length(out)), **({'sound': True} if i in SPOKEN else {})}


if __name__ == '__main__':
    with ThreadPoolExecutor(3) as pool:
        files = dict(pool.map(one, V.items()))
    with open(os.path.join(ROOT, 'assets/js/data/video-files.js'), 'w', encoding='utf8', newline='\n') as fh:
        fh.write('// Written by tools/build_videos.py. The business\'s own bale videos, hosted here: post number -> file, seconds, sound.\nexport const VIDEO_FILES = ' + json.dumps(files, indent=1) + ';\n')
    print(len(files), 'videos', round(sum(os.path.getsize(os.path.join(ROOT, f['file'])) for f in files.values()) / 1e6), 'MB')
