# YouTube Short: Why war elephants were terrified of pigs (siege of Megara, c. 266 BC)
# Stil: Gemini-2D-Illustrationen in Ebenen + Parallax/Puppet-Animation (Vorlage ys_rope)
# Sources (checked 2026-12-16):
# Polyaenus, Stratagems 4.6.3 (attalus.org/translate/polyaenus4B.html): at the siege of Megara Antigonus brought his elephants into the attack; the Megarians
#   coated pigs in pitch, set fire to it and released them; the pigs shrieked and charged, elephants broke ranks and fled in different directions;
#   afterwards Antigonus ordered the Indian handlers to raise pigs alongside the elephants to accustom them to sight and noise. (page dates 265 BC)
# Bad Ancient "Were pigs set on fire to fight elephants?" (badancient.com/claims/incendiary-pigs): 266 BC; Aelian 16.36 repeats the story; Seneca, Of Anger 2.11.5
#   "the elephant fears the sound of pigs"; verdict "half true", sources written centuries later -> wording "ancient writers say" in video + note in description.
# Not used: Romans/Beneventum with fire, numbers of elephants or pigs.
import json, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
L = []
def A(t, s, **k): L.append(dict(text=t, spec=s, **k))
A("Why war elephants were terrified of pigs.", dict(shot="hook", mood="tense"))
A("Around 266 BC, King Antigonus attacks the Greek city of Megara.", dict(shot="king"))
A("And he brings the tanks of the ancient world: elephants.", dict(shot="tanks"))
A("The defenders need a miracle. So they fetch their pigs.", dict(shot="megar"))
A("Ancient writers say they covered the pigs in pitch, lit it...", dict(shot="pitch"))
A("...and let them loose!", dict(shot="loose", cut=True))
A("The pigs charge, squealing like crazy.", dict(shot="charge"))
A("And the giants break ranks and run in every direction!", dict(shot="run"))
A("Even the Roman thinker Seneca wrote that elephants fear the sound of pigs.", dict(shot="seneca"))
A("So the king gave a new order: raise the elephants together with pigs.", dict(shot="stable"))
A("Would you pick the elephant, or the pig?", dict(shot="end"))
P = dict(title="Short: War elephants afraid of pigs (Gemini 2.5D layers)",
         _sources=open(__file__).read().split("import json")[0].replace("# ", "").strip(),
         size=[1080, 1920], fps=30, scene="scene.html", voice="en-US-AndrewMultilingualNeural", rate="+16%",
         lead=0.05, gap=0.1, tail=0.4, crf=20, music=dict(style="cinematic", bpm=100, gain=0.22, duck_ratio=2),
         sfx_vary=True, sfx_gain=0.5, lines=L)
json.dump(P, open("project.json", "w"), indent=1, ensure_ascii=False)
print(len(L), "lines", sum(len(l["text"].split()) for l in L), "words")
