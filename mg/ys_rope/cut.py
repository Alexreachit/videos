# Freistellen (Logik wie lib/keyout.py), aber auf die Bounding-Box zuschneiden (nicht quadratisch) -> img/<name>.png
import numpy as np
from PIL import Image, ImageFilter
def key(im):
    im=np.asarray(im.convert("RGB")).astype(np.float32); r,g,b=im[...,0],im[...,1],im[...,2]
    bg=np.array([255.,0.,255.])
    d=np.sqrt(((im-bg)**2).sum(-1)); mag=np.clip((np.minimum(r,b)-g)/255.0,0,1)
    a=np.clip((d-60)/90.0,0,1); a=np.minimum(a,1-np.clip((mag-.35)/.35,0,1)*(d<200))
    al=Image.fromarray((a*255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8))
    spill=np.clip(np.minimum(r,b)-g,0,None); k=(np.asarray(al)<250)*1.0
    im[...,0]=r-spill*.6*k; im[...,2]=b-spill*.6*k
    out=Image.fromarray(np.clip(im,0,255).astype(np.uint8)).convert("RGBA"); out.putalpha(al); return out
def save(out,name,scale=1.0):
    bb=out.getbbox(); o=out.crop(bb)
    if scale!=1: o=o.resize((round(o.width*scale),round(o.height*scale)),Image.LANCZOS)
    o.save(f'img/{name}.png'); print(name,bb,o.size)
for n in ['arch','sold','sold_run','marc','ship']: save(key(Image.open(f'src/{n}.png')),n)
rs=Image.open('src/ropesplash.png'); save(key(rs.crop((0,0,446,1024))),'rope'); save(key(rs.crop((446,0,1024,1024))),'splash')
c=Image.open('src/claw.png').convert('RGB'); k=key(c)
beam=k.copy(); px=beam.load()
hook=Image.new('RGBA',k.size,(0,0,0,0)); hook.paste(k.crop((770,215,945,840)),(770,215))
from PIL import ImageDraw
m=Image.new('L',k.size,255); ImageDraw.Draw(m).rectangle((770,215,1023,1023),fill=0)
beam.putalpha(Image.fromarray(np.minimum(np.asarray(beam.split()[3]),np.asarray(m))))
beam.save('img/claw.png'); hook.crop(hook.getbbox()).save('img/hook.png'); print('hook bbox',hook.getbbox())
for n in ['bg_wall','bg_sea','bg_work','bg_camp']:
    Image.open(f'src/{n}.png').convert('RGB').resize((1188,2112),Image.LANCZOS).save(f'img/{n}.jpg',quality=92)
