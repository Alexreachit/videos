# TikTok-Serie "Bis zum Erdkern" – Tag 11 (Aufbau von Alex freigegeben 2026-11-28: Joel wird LKW-Fahrer, faehrt den Dreck weg -> alle graben doppelt so tief).
# Zahlen (Alex, Tag-10-Video): 49 Likes, 0 Shares -> 49 Schaufeln je Arbeiter. Follower 869 + 24 = 893. Neuester Follower: Simi.
# 891 * 49 * 0,2 m = 8.731,8 m; Blake 98 m; Emilio 98 m; Riesenbohrer (Baldi) 10.000 m
# -> heute 18.927,8 m (18,9 km). Gesamt 151.811,7 + 18.927,8 = 170.739,5 m (170,7 km). Rest 6.370 - 170,74 = 6.199,3 km.
import json, os, shutil, sys
os.chdir(os.path.dirname(os.path.abspath(__file__)))
P5 = json.load(open("../erd07/project.json"))
NEW = [("Tag 11: Wir graben ein Loch bis zum Erdkern!", "Tag elf: Wir graben ein Loch bis zum Erdkern!", "intro"),
       ("Folgen: Arbeiter. Like: Schaufel. Share: fünf Schaufeln!", None, "rules"),
       ("Wir sind jetzt 893 Arbeiter!", "Wir sind jetzt achthundertdreiundneunzig Arbeiter!", "count"),
       ("Neu dabei: Simi! Willkommen am Loch!", None, "newest"),
       ("49 Likes, 0 Shares: 49 Schaufeln!", "Neunundvierzig Likes, null Shares: neunundvierzig Schaufeln!", "calc"),
       ("Joel fragt: Kann ich LKW-Fahrer sein? Klar! Hier ist dein Laster!", None, "drill"),
       ("Er fährt den Dreck weg: Alle graben heute doppelt so tief!", None, "turbo"),
       ("Heute 18,9 Kilometer. Jetzt sind wir über 170 Kilometer tief!", "Heute achtzehn Komma neun Kilometer. Jetzt sind wir über hundertsiebzig Kilometer tief!", "desc"),
       ("Noch über 6.190 Kilometer!", "Noch über sechstausendeinhundertneunzig Kilometer!", "earth"),
       None]
L = []
for i, n in enumerate(NEW):
    if n is None:
        k = 8; L.append(dict(P5["lines"][k], spec=dict(type="comment"))); continue
    txt, say, sp = n; L.append(dict(text=txt, spec=dict(type=sp), **({"say": say} if say else {})))
json.dump(dict(P5, title="TikTok-Serie Bis zum Erdkern – Tag 11 (Deutsch)", voice="elevenlabs:Alexander - Deep TV Narrator (erd13/voice; Zeile 9 aus erd07)", lines=L), open("project.json", "w"), indent=1, ensure_ascii=False)
NI = [i for i, n in enumerate(NEW) if n]
os.makedirs("tmpv", exist_ok=True); shutil.copy("build_voice.py", "tmpv/build_voice.py")
json.dump({"lines": [L[i] for i in NI]}, open("tmpv/project.json", "w"), ensure_ascii=False)
if len(sys.argv) > 1 and sys.argv[1] == "assemble":   # nach build_voice: voice/ zusammensetzen
    os.makedirs("voice", exist_ok=True); dn = json.load(open("tmpv/voice/durs.json")); wn = json.load(open("tmpv/voice/words.json"))
    d5 = json.load(open("../erd07/voice/durs.json")); w5 = json.load(open("../erd07/voice/words.json")); D, W = [], []
    for i, n in enumerate(NEW):
        if n is None: k = 8; shutil.copy(f"../erd07/voice/{k:02d}.mp3", f"voice/{i:02d}.mp3"); D.append(d5[k]); W.append(w5[k])
        else: j = NI.index(i); shutil.copy(f"tmpv/voice/{j:02d}.mp3", f"voice/{i:02d}.mp3"); D.append(dn[j]); W.append(wn[j])
    # Wortzeiten Zeile 5/6 an gemessene Pausen angepasst (silencedetect: Klar ab 3,38 s, Hier ab 4,19 s; Alle ab 1,38 s, doppelt ab 2,46 s)
    W[5] = [[w, a, b] for w, a, b in zip(W[5] and [x[0] for x in W[5]], [0, .35, 1.02, 1.32, 1.6, 2.7, 3.38, 4.19, 4.44, 4.62, 4.82], [.32, .8, 1.3, 1.55, 2.6, 3.15, 3.75, 4.42, 4.6, 4.8, 5.08])]
    W[6] = [[w, a, b] for w, a, b in zip([x[0] for x in W[6]], [0, .14, .42, .57, .8, 1.38, 1.62, 1.97, 2.46, 2.82, 2.97], [.12, .4, .55, .78, .98, 1.6, 1.95, 2.3, 2.8, 2.95, 3.28])]
    json.dump(D, open("voice/durs.json", "w")); json.dump(W, open("voice/words.json", "w"), ensure_ascii=False)
    for l, d in zip(L, D): print(round(d, 2), l["text"])
else:
    print(' <break time="1s"/> '.join(L[i].get("say", L[i]["text"]) for i in NI))
