# Atlas (1400er-Zellen) zerlegen, freistellen (Logik aus ys_pigs/cut.py), auf Bounding-Box zuschneiden
import sys, numpy as np
from PIL import Image, ImageFilter
def key(im):
    im=np.asarray(im.convert("RGB")).astype(np.float32); r,g,b=im[...,0],im[...,1],im[...,2]
    d=np.sqrt(((im-np.array([255.,0.,255.]))**2).sum(-1)); mag=np.clip((np.minimum(r,b)-g)/255.0,0,1)
    a=np.clip((d-60)/90.0,0,1); a=np.minimum(a,1-np.clip((mag-.35)/.35,0,1)*(d<200))
    al=Image.fromarray((a*255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8))
    spill=np.clip(np.minimum(r,b)-g,0,None); k=(np.asarray(al)<250)*1.0
    im[...,0]=r-spill*.6*k; im[...,2]=b-spill*.6*k
    out=Image.fromarray(np.clip(im,0,255).astype(np.uint8)).convert("RGBA"); out.putalpha(al); return out
A=Image.open(sys.argv[1]).convert('RGB')
for i,n in enumerate(['bg_burn','bg_hill','bg_cliff','bg_street']): A.crop((1400*i,0,1400*i+756,1344)).resize((1188,2112),Image.LANCZOS).save(f'img/{n}.jpg',quality=92)
for i,n in enumerate(['gaul','gaul_fall','manlius','guard','goose','dog','goose_litter']):
    o=key(A.crop((1400*(i+4),0,1400*(i+4)+1024,1024))); bb=o.getchannel('A').point(lambda v:255*(v>40)).getbbox(); o=o.crop(bb); o.save(f'img/{n}.png'); print(n,bb,o.size)
