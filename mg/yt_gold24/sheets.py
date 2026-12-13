# Kontaktblaetter aus still_*.jpg (Fake-TTS-Pruefung): python3 sheets.py <outdir> [per=12]
import sys, glob, os, re
from PIL import Image, ImageDraw, ImageFont
d = sys.argv[1]; per = int(sys.argv[2]) if len(sys.argv) > 2 else 12
fs = sorted(glob.glob(os.path.join(d, 'still_*.jpg')), key=lambda f: float(re.findall(r'still_([\d.]+)', f)[0].rstrip('.')))
od = os.path.join(d, 'sheets'); os.makedirs(od, exist_ok=True)
for f in glob.glob(os.path.join(od, '*.jpg')): os.remove(f)
font = ImageFont.load_default(size=30)
for s in range(0, len(fs), per):
    grp = fs[s:s + per]; W, H = 640, 360
    im = Image.new('RGB', (3 * W, ((len(grp) + 2) // 3) * H))
    for k, f in enumerate(grp):
        t = Image.open(f).convert('RGB').resize((W, H)); dr = ImageDraw.Draw(t)
        lab = f"{s + k}: {re.findall(r'still_([\d.]+)', f)[0].rstrip('.')}s"; dr.rectangle([0, 0, 200, 38], fill='black'); dr.text((6, 3), lab, fill='yellow', font=font)
        im.paste(t, ((k % 3) * W, (k // 3) * H))
    im.save(os.path.join(od, f'sheet{s // per:02d}.jpg'), quality=85)
print(len(fs), 'stills ->', od)
