# TikTok-Serie "Bis zum Erdkern" – Tag 12 (Aufbau von Alex freigegeben 2026-11-29: Gabriel fragt "Wo bin ich" -> gefunden + goldener Helm; Joel faehrt weiter Laster).
# Zahlen (Alex, Tag-11-Video): 15 Likes, 0 Shares -> 15 Schaufeln je Arbeiter. Follower 893 + 1 = 894. Neuester Follower: Leon (von Alex freigegeben, ausgedacht).
# 892 * 15 * 0,2 m = 2.676 m; Blake 30 m; Emilio 30 m; Riesenbohrer (Baldi) 10.000 m
# -> heute 12.736 m (12,7 km). Gesamt 170.739,5 + 12.736 = 183.475,5 m (183,5 km). Rest 6.370 - 183,48 = 6.186,5 km.
import json, os, shutil, sys
os.chdir(os.path.dirname(os.path.abspath(__file__)))
P5 = json.load(open("../erd07/project.json"))
NEW = [("Tag 12: Wir graben ein Loch bis zum Erdkern!", "Tag zwölf: Wir graben ein Loch bis zum Erdkern!", "intro"),
       ("Folgen: Arbeiter. Like: Schaufel. Share: fünf Schaufeln!", None, "rules"),
       ("Wir sind jetzt 894 Arbeiter!", "Wir sind jetzt achthundertvierundneunzig Arbeiter!", "count"),
       ("Neu dabei: Leon! Willkommen am Loch!", None, "newest"),
       ("15 Likes, 0 Shares: 15 Schaufeln!", "Fünfzehn Likes, null Shares: fünfzehn Schaufeln!", "calc"),
       ("Gabriel fragt: Wo bin ich? Hier bist du! Dein Preis: ein goldener Helm!", None, "drill"),
       ("Und Joel fährt weiter Laster: Alle graben wieder doppelt so tief!", None, "turbo"),
       ("Heute 12,7 Kilometer. Jetzt sind wir über 183 Kilometer tief!", "Heute zwölf Komma sieben Kilometer. Jetzt sind wir über hundertdreiundachtzig Kilometer tief!", "desc"),
       ("Noch über 6.186 Kilometer!", "Noch über sechstausendeinhundertsechsundachtzig Kilometer!", "earth"),
       None]
L = []
for i, n in enumerate(NEW):
    if n is None:
        k = 8; L.append(dict(P5["lines"][k], spec=dict(type="comment"))); continue
    txt, say, sp = n; L.append(dict(text=txt, spec=dict(type=sp), **({"say": say} if say else {})))
json.dump(dict(P5, title="TikTok-Serie Bis zum Erdkern – Tag 12 (Deutsch)", voice="elevenlabs:Alexander - Deep TV Narrator (erd14/voice; Zeile 9 aus erd07)", lines=L), open("project.json", "w"), indent=1, ensure_ascii=False)
NI = [i for i, n in enumerate(NEW) if n]
os.makedirs("tmpv", exist_ok=True); shutil.copy("build_voice.py", "tmpv/build_voice.py")
json.dump({"lines": [L[i] for i in NI]}, open("tmpv/project.json", "w"), ensure_ascii=False)
if len(sys.argv) > 1 and sys.argv[1] == "assemble":   # nach build_voice: voice/ zusammensetzen
    os.makedirs("voice", exist_ok=True); dn = json.load(open("tmpv/voice/durs.json")); wn = json.load(open("tmpv/voice/words.json"))
    d5 = json.load(open("../erd07/voice/durs.json")); w5 = json.load(open("../erd07/voice/words.json")); D, W = [], []
    for i, n in enumerate(NEW):
        if n is None: k = 8; shutil.copy(f"../erd07/voice/{k:02d}.mp3", f"voice/{i:02d}.mp3"); D.append(d5[k]); W.append(w5[k])
        else: j = NI.index(i); shutil.copy(f"tmpv/voice/{j:02d}.mp3", f"voice/{i:02d}.mp3"); D.append(dn[j]); W.append(wn[j])
    # Wortzeiten Zeile 5/6 an gemessene Pausen angepasst (silencedetect)
    W[5] = [[w, a, b] for w, a, b in zip([x[0] for x in W[5]], [0, .4, 1.05, 1.25, 1.38, 1.83, 1.98, 2.14, 2.6, 2.8, 3.37, 3.55, 4.0], [.38, .76, 1.22, 1.36, 1.54, 1.96, 2.12, 2.3, 2.78, 3.18, 3.53, 3.98, 4.38])]
    W[6] = [[w, a, b] for w, a, b in zip([x[0] for x in W[6]], [0, .2, .55, .95, 1.4, 2.38, 2.62, 2.98, 3.3, 3.7, 3.85], [.18, .52, .9, 1.35, 2.0, 2.6, 2.95, 3.27, 3.68, 3.83, 4.12])]
    json.dump(D, open("voice/durs.json", "w")); json.dump(W, open("voice/words.json", "w"), ensure_ascii=False)
    for l, d in zip(L, D): print(round(d, 2), l["text"])
else:
    print(' <break time="1s"/> '.join(L[i].get("say", L[i]["text"]) for i in NI))
