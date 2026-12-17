from PIL import Image, ImageDraw, ImageFont
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
ASSETS=ROOT/'assets'; ASSETS.mkdir(exist_ok=True)
def font(size,bold=False):
    paths=['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf' if bold else '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf']
    for p in paths:
        try:return ImageFont.truetype(p,size)
        except:pass
    return ImageFont.load_default()
def draw(w,h,path):
    img=Image.new('RGB',(w,h),(7,17,31)); d=ImageDraw.Draw(img)
    for x in range(w):
        r=int(7+30*x/w); g=int(17+45*x/w); b=int(31+70*x/w); d.line([(x,0),(x,h)],fill=(r,g,b))
    d.rounded_rectangle([60,60,w-60,h-60],radius=42,outline=(53,224,161),width=4)
    d.text((90,90),'PRICE HUNTER GLOBAL',font=font(54,True),fill=(244,248,255))
    d.text((90,165),'Type a product. Hunt every country.',font=font(38,True),fill=(53,224,161))
    d.text((90,225),'Compare landed cost after shipping, VAT and fees.',font=font(30),fill=(185,201,223))
    stores=['Google','AliExpress','Temu','Taobao','1688','Amazon','eBay','Geekbuying']
    x=90;y=310
    for s in stores:
        tw=d.textlength(s,font=font(26,True))+36
        if x+tw>w-90:x=90;y+=70
        d.rounded_rectangle([x,y,x+tw,y+48],radius=24,fill=(19,39,67),outline=(41,71,111),width=2)
        d.text((x+18,y+9),s,font=font(26,True),fill=(244,248,255));x+=tw+16
    d.rounded_rectangle([90,h-210,w-90,h-105],radius=28,fill=(8,24,44),outline=(41,71,111),width=2)
    d.text((120,h-185),'Ad price €24.99  →  exact variant  →  landed €11.40',font=font(34,True),fill=(255,209,102))
    d.text((120,h-135),'Trust score · tax estimate · returns · no auto-buying',font=font(26),fill=(185,201,223))
    img.save(path)
draw(1600,900,ASSETS/'hero.png')
draw(1280,640,ASSETS/'social-preview.png')
# Animated GIF: price drops
frames=[]
for i,price in enumerate(['€24.99','€18.50','€13.20','€11.40']):
    img=Image.new('RGB',(800,450),(7,17,31));d=ImageDraw.Draw(img)
    d.text((50,45),'PRICE HUNTER GLOBAL',font=font(38,True),fill=(244,248,255))
    d.text((50,120),'Same product. Every country.',font=font(30,True),fill=(53,224,161))
    d.text((50,205),price,font=font(92,True),fill=(255,209,102))
    d.text((50,330),'landed cost + trust score',font=font(28),fill=(185,201,223))
    frames.append(img)
frames[0].save(ASSETS/'demo.gif',save_all=True,append_images=frames[1:],duration=650,loop=0)
svg='''<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#07111f"/><stop offset="1" stop-color="#17456f"/></linearGradient></defs><rect width="1600" height="900" fill="url(#g)"/><rect x="60" y="60" width="1480" height="780" rx="42" fill="none" stroke="#35e0a1" stroke-width="4"/><text x="90" y="145" font-family="Arial,sans-serif" font-size="58" font-weight="700" fill="#f4f8ff">PRICE HUNTER GLOBAL</text><text x="90" y="215" font-family="Arial,sans-serif" font-size="40" font-weight="700" fill="#35e0a1">Type a product. Hunt every country.</text><text x="90" y="275" font-family="Arial,sans-serif" font-size="31" fill="#b9c9df">Compare landed cost after shipping, VAT and fees.</text><text x="90" y="390" font-family="Arial,sans-serif" font-size="34" fill="#f4f8ff">Google · AliExpress · Temu · Taobao · 1688 · Amazon · eBay</text><rect x="90" y="620" width="1420" height="130" rx="28" fill="#08182c" stroke="#29476f"/><text x="120" y="695" font-family="Arial,sans-serif" font-size="38" font-weight="700" fill="#ffd166">Ad price €24.99 → exact variant → landed €11.40</text></svg>'''
(ASSETS/'hero.svg').write_text(svg)
print('visuals written')
