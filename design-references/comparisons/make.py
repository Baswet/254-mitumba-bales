from PIL import Image,ImageDraw,ImageFont
R=Image.open('design-references/why-section/00-blueprint.webp').convert('RGB')
S=Image.open('docs/screenshots/home-1528.jpg').convert('RGB')
def top(im,a,b,x):
    n=0
    for y in range(a,b):
        p=im.getpixel((x,y)); ok=165<p[0]<205 and 120<p[1]<155 and 120<p[2]<155
        n=n+1 if ok else 0
        if n>40: return y-n+1

r=top(R,0,1200,200); s=top(S,4000,S.height,200); print(r,s)
R=R.crop((36,0,1564,1200)); C=S.crop((0,s-r,1528,s-r+1200))
f=ImageFont.truetype('arialbd.ttf',34)
W=Image.new('RGB',(3096,1270),'white');d=ImageDraw.Draw(W)
W.paste(R,(0,70));W.paste(C,(1568,70))
d.text((10,16),'Your reference image',fill='black',font=f);d.text((1578,16),'The website, same scale',fill='black',font=f)
O='design-references/comparisons/'
W.save(O+'why-choose-us-side-by-side.jpg',quality=88)
def sec(w):
    im=Image.open(f'docs/screenshots/home-{w}.jpg').convert('RGB')
    ok=lambda p:all(abs(a-b)<14 for a,b in zip(p,(100,32,32)))
    ys=[y for y in range(im.height) if ok(im.getpixel((3,y))) and ok(im.getpixel((w-4,y)))]
    return im.crop((0,ys[0],w,ys[-1]+1))
a,b=sec(390),sec(768); print(a.size,b.size)
P=Image.new('RGB',(1218,max(a.height,b.height)),'#ddd');P.paste(a,(0,0));P.paste(b,(450,0));P.save(O+'why-phone-tablet.jpg',quality=88)

sec(1528).save(O+'why-desktop-1528.jpg',quality=88)
