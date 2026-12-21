import sys,glob,re
from PIL import Image, ImageDraw
fs=sorted(glob.glob(sys.argv[1]+'/still_*.jpg'))
th=[Image.open(f).resize((270,480)) for f in fs]
cols=7;rows=(len(th)+cols-1)//cols;o=Image.new('RGB',(cols*270,rows*500),'white');d=ImageDraw.Draw(o)
for i,(im,f) in enumerate(zip(th,fs)):o.paste(im,((i%cols)*270,(i//cols)*500));d.text(((i%cols)*270+5,(i//cols)*500+484),f.split('still_')[1],fill=(0,0,0))
o.save(sys.argv[2],quality=88)
