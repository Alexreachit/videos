# Erzeugt feed.png: generischer vertikaler Kurzvideo-Feed (kein Markenlogo) fuer den Handy-Bildschirm
from PIL import Image, ImageDraw, ImageFilter
import math, os
W, H, N = 540, 1170, 6
im = Image.new("RGB", (W, H * N)); d = ImageDraw.Draw(im)
PAL = [((255,94,120),(255,196,90)), ((70,140,255),(120,230,255)), ((40,200,140),(200,255,140)), ((160,90,255),(255,120,220)), ((255,150,40),(255,230,120)), ((30,60,120),(90,200,255))]
def grad(y0, c0, c1):
    for y in range(H):
        t = y / H; c = tuple(int(c0[i] + (c1[i]-c0[i])*t) for i in range(3)); d.line([(0, y0+y), (W, y0+y)], fill=c)
for p in range(N):
    y0 = p * H; c0, c1 = PAL[p]; grad(y0, c0, c1)
    cx, cy = W//2, y0 + H//2 - 60
    k = p % 6
    if k == 0:   # Katze
        d.ellipse([cx-150, cy-40, cx+150, cy+220], fill=(255,255,255)); d.ellipse([cx-110, cy-170, cx+110, cy+40], fill=(255,255,255))
        d.polygon([(cx-100,cy-120),(cx-70,cy-220),(cx-30,cy-150)], fill=(255,255,255)); d.polygon([(cx+100,cy-120),(cx+70,cy-220),(cx+30,cy-150)], fill=(255,255,255))
        d.ellipse([cx-55,cy-90,cx-25,cy-55], fill=(30,30,40)); d.ellipse([cx+25,cy-90,cx+55,cy-55], fill=(30,30,40)); d.arc([cx-30,cy-60,cx+30,cy-20], 20, 160, fill=(30,30,40), width=6)
    elif k == 1:  # Welle / Surfen
        for i in range(5): d.arc([cx-260+i*20, cy-100+i*40, cx+260-i*20, cy+300+i*40], 180, 360, fill=(255,255,255), width=14)
        d.ellipse([cx+60, cy-260, cx+190, cy-130], fill=(255,240,150))
    elif k == 2:  # Essen: Burger
        d.ellipse([cx-170, cy-150, cx+170, cy+10], fill=(230,150,60)); d.rectangle([cx-180, cy-10, cx+180, cy+40], fill=(90,50,30))
        d.rectangle([cx-185, cy+40, cx+185, cy+70], fill=(120,200,60)); d.rounded_rectangle([cx-170, cy+70, cx+170, cy+150], 40, fill=(230,150,60))
    elif k == 3:  # Tanzende Figur (Rundkopf)
        d.ellipse([cx-80, cy-240, cx+80, cy-80], fill=(255,236,210)); d.line([cx, cy-80, cx, cy+120], fill=(255,255,255), width=40)
        d.line([cx, cy-30, cx-150, cy-140], fill=(255,255,255), width=30); d.line([cx, cy-30, cx+140, cy+40], fill=(255,255,255), width=30)
        d.line([cx, cy+120, cx-110, cy+280], fill=(255,255,255), width=34); d.line([cx, cy+120, cx+90, cy+290], fill=(255,255,255), width=34)
        d.ellipse([cx-35,cy-180,cx-15,cy-155], fill=(30,30,40)); d.ellipse([cx+15,cy-180,cx+35,cy-155], fill=(30,30,40))
    elif k == 4:  # Auto
        d.rounded_rectangle([cx-220, cy, cx+220, cy+130], 50, fill=(220,40,60)); d.rounded_rectangle([cx-130, cy-90, cx+120, cy+20], 40, fill=(220,40,60))
        d.rectangle([cx-100, cy-70, cx+90, cy+5], fill=(180,230,255)); d.ellipse([cx-180,cy+90,cx-80,cy+190], fill=(30,30,40)); d.ellipse([cx+80,cy+90,cx+180,cy+190], fill=(30,30,40))
    else:        # Stadt bei Nacht
        for i in range(7):
            x = 20 + i*75; h = 200 + (i*137) % 300; d.rectangle([x, cy+260-h, x+60, cy+260], fill=(20,30,60))
            for wy in range(cy+280-h, cy+250, 40):
                for wx in (x+12, x+36): d.rectangle([wx, wy, wx+12, wy+18], fill=(255,220,120))
    # rechte Icon-Spalte
    for j, ic in enumerate(["heart", "bubble", "arrow"]):
        x, y = W-70, y0 + 600 + j*120
        if ic == "heart":
            d.ellipse([x-30,y-22,x,y+8], fill=(255,255,255)); d.ellipse([x-2,y-22,x+28,y+8], fill=(255,255,255)); d.polygon([(x-29,y-2),(x+27,y-2),(x-1,y+34)], fill=(255,255,255))
        elif ic == "bubble":
            d.ellipse([x-30,y-26,x+30,y+22], fill=(255,255,255)); d.polygon([(x-14,y+14),(x-24,y+36),(x+2,y+20)], fill=(255,255,255))
        else:
            d.polygon([(x-28,y+20),(x+4,y-24),(x+4,y-6),(x+30,y-6),(x+30,y+10),(x+4,y+10),(x+4,y+28)], fill=(255,255,255))
        d.rounded_rectangle([x-24, y+44, x+24, y+56], 6, fill=(255,255,255))
    d.ellipse([W-100, y0+470, W-40, y0+530], fill=(255,236,210), outline=(255,255,255), width=5)
    # Untertitel-Platzhalter
    d.rounded_rectangle([30, y0+H-230, 250, y0+H-200], 14, fill=(255,255,255)); d.rounded_rectangle([30, y0+H-185, 420, y0+H-165], 10, fill=(235,235,235)); d.rounded_rectangle([30, y0+H-152, 330, y0+H-132], 10, fill=(235,235,235))
    # Fortschrittsbalken + untere Leiste
    d.rectangle([0, y0+H-96, W, y0+H], fill=(12,12,16))
    for j in range(5): d.rounded_rectangle([40+j*105, y0+H-66, 80+j*105, y0+H-36], 8, fill=(255,255,255) if j != 2 else (255,60,90))
    d.rounded_rectangle([170, y0+40, 250, y0+50], 4, fill=(235,235,235)); d.rounded_rectangle([290, y0+40, 370, y0+50], 4, fill=(255,255,255))
im.save(os.path.join(os.path.dirname(os.path.abspath(__file__)), "feed.png"))
print(im.size)
