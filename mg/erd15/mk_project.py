# TikTok-Serie "Bis zum Erdkern" – Tag 13 (Aufbau von Alex freigegeben 2026-11-30: Dynamit (50 km), Joel Anhaenger + Konsti 2. Laster, "Wo bin ich": barsan/Alan/Trey gefunden).
# Zahlen (Alex, Tag-12-Video): 34 Likes, 2 Shares -> 34 + 2*5 = 44 Schaufeln. Follower 894 + 14 = 908. Neuester Follower: rival noob.
# 906 * 44 * 0,2 m = 7.972,8 m; Blake 88 m; Emilio 88 m; Riesenbohrer 10.000 m; Dynamit 50.000 m
# -> heute 68.148,8 m (68,1 km). Gesamt 183.475,5 + 68.148,8 = 251.624,3 m (251,6 km). Rest 6.370 - 251,62 = 6.118,4 km.
import json, os, shutil, sys
os.chdir(os.path.dirname(os.path.abspath(__file__)))
P5 = json.load(open("../erd07/project.json"))
NEW = [("Tag 13: Wir graben ein Loch bis zum Erdkern!", "Tag dreizehn: Wir graben ein Loch bis zum Erdkern!", "intro"),
       ("Folgen: Arbeiter. Like: Schaufel. Share: fünf Schaufeln!", None, "rules"),
       ("Wir sind jetzt 908 Arbeiter!", "Wir sind jetzt neunhundertacht Arbeiter!", "count"),
       ("Neu dabei: rival noob! Und barsan, Alan und Trey: Hier seid ihr!", "Neu dabei: Reiwel Nuub! Und Barsan, Alan und Trey: Hier seid ihr!", "newest"),
       ("34 Likes, 2 Shares: 44 Schaufeln!", "Vierunddreißig Likes, zwei Shares: vierundvierzig Schaufeln!", "calc"),
       ("Joel kriegt einen Anhänger, Konsti einen zweiten Laster: Alle graben doppelt so tief!", None, "drill"),
       ("Und jetzt: Dynamit! Drei, zwei, eins!", None, "turbo"),
       ("Heute 68,1 Kilometer. Jetzt sind wir über 251 Kilometer tief!", "Heute achtundsechzig Komma eins Kilometer. Jetzt sind wir über zweihunderteinundfünfzig Kilometer tief!", "desc"),
       ("Noch über 6.118 Kilometer!", "Noch über sechstausendeinhundertachtzehn Kilometer!", "earth"),
       None]
L = []
for i, n in enumerate(NEW):
    if n is None:
        k = 8; L.append(dict(P5["lines"][k], spec=dict(type="comment"))); continue
    txt, say, sp = n; L.append(dict(text=txt, spec=dict(type=sp), **({"say": say} if say else {})))
json.dump(dict(P5, title="TikTok-Serie Bis zum Erdkern – Tag 13 (Deutsch)", voice="elevenlabs:Alexander - Deep TV Narrator (erd15/voice; Zeile 9 aus erd07)", lines=L), open("project.json", "w"), indent=1, ensure_ascii=False)
NI = [i for i, n in enumerate(NEW) if n]
os.makedirs("tmpv", exist_ok=True); shutil.copy("build_voice.py", "tmpv/build_voice.py")
json.dump({"lines": [L[i] for i in NI]}, open("tmpv/project.json", "w"), ensure_ascii=False)
if len(sys.argv) > 1 and sys.argv[1] == "assemble":   # nach build_voice: voice/ zusammensetzen
    os.makedirs("voice", exist_ok=True); dn = json.load(open("tmpv/voice/durs.json")); wn = json.load(open("tmpv/voice/words.json"))
    d5 = json.load(open("../erd07/voice/durs.json")); w5 = json.load(open("../erd07/voice/words.json")); D, W = [], []
    for i, n in enumerate(NEW):
        if n is None: k = 8; shutil.copy(f"../erd07/voice/{k:02d}.mp3", f"voice/{i:02d}.mp3"); D.append(d5[k]); W.append(w5[k])
        else: j = NI.index(i); shutil.copy(f"tmpv/voice/{j:02d}.mp3", f"voice/{i:02d}.mp3"); D.append(dn[j]); W.append(wn[j])
    # Wortzeiten Zeile 3/5/6 an gemessene Pausen angepasst (silencedetect)
    def _fix(i, st):
        ws = [x[0] for x in W[i]]; en = st[1:] + [D[i] - .05]; W[i] = [[w, a, max(a + .1, b - .03)] for w, a, b in zip(ws, st, en)]
    _fix(3, [0, .25, .82, 1.1, 1.57, 2.18, 2.56, 2.85, 3.18, 4.13, 4.4, 4.6])
    _fix(5, [0, .28, .62, .95, 1.45, 1.85, 2.15, 2.6, 3.11, 3.4, 3.98, 4.4, 4.55])
    _fix(6, [0, .25, 1.1, 2.1, 2.63, 3.08])
    json.dump(D, open("voice/durs.json", "w")); json.dump(W, open("voice/words.json", "w"), ensure_ascii=False)
    for l, d in zip(L, D): print(round(d, 2), l["text"])
else:
    print(' <break time="1s"/> '.join(L[i].get("say", L[i]["text"]) for i in NI))
