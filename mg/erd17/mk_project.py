# TikTok-Serie "Bis zum Erdkern" – Tag 15 (Aufbau von Alex freigegeben 2026-12-03: Sprengauto 150 km im Hook gezeigt, Explosion bei ca. 2/3; Jan zuendet; Daniel/D.ftb/Jan dabei; Levi-Atombomben-Teaser).
# Zahlen (Alex, Tag-14-Video): 51 Likes, 1 Share -> 51 + 1*5 = 56 Schaufeln. Follower 985 + 42 = 1.027 (1.025 graben). Neuester Follower: Alex Harvart.
# 1.025 * 56 * 0,2 m = 11.480 m; Blake 88 m; Emilio 88 m; Riesenbohrer 10.000 m; Sprengauto 150.000 m
# -> heute 171.656 m (171,7 km). Gesamt 422.156,5 + 171.656 = 593.812,5 m (593,8 km). Rest 6.370 - 593,81 = 5.776,2 km.
import json, os, shutil, sys
os.chdir(os.path.dirname(os.path.abspath(__file__)))
P5 = json.load(open("../erd07/project.json"))
NEW = [("Tag 15: Wir graben ein Loch bis zum Erdkern – und heute fliegt ein Auto in die Luft!", "Tag fünfzehn: Wir graben ein Loch bis zum Erdkern! Und heute fliegt ein Auto in die Luft!", "intro"),
       ("Folgen: Arbeiter. Like: Schaufel. Share: fünf Schaufeln!", None, "rules"),
       ("Wir sind jetzt 1.027 Arbeiter!", "Wir sind jetzt tausendsiebenundzwanzig Arbeiter!", "count"),
       ("Neu dabei: Alex Harvart! Und Daniel, D.ftb und Jan: Ihr seid dabei!", "Neu dabei: Alex Harvart! Und Daniel, De-Ef-Te-Be und Jan: Ihr seid dabei!", "newest"),
       ("51 Likes, 1 Share: 56 Schaufeln!", "Einundfünfzig Likes, ein Share: sechsundfünfzig Schaufeln!", "calc"),
       ("Jan, du hast es verdient: Du zündest das Sprengauto!", None, "drill"),
       ("Achtung! Drei, zwei, eins!", None, "turbo"),
       ("Heute 171,7 Kilometer. Jetzt sind wir über 593 Kilometer tief!", "Heute hunderteinundsiebzig Komma sieben Kilometer. Jetzt sind wir über fünfhundertdreiundneunzig Kilometer tief!", "desc"),
       ("Noch über 5.776 Kilometer!", "Noch über fünftausend siebenhundert sechsundsiebzig Kilometer!", "earth"),
       ("Levi will eine Atombombe! Sollen wir das wagen? Schreib es in die Kommentare!", None, "comment")]
REUSE = {1: 1, 6: 6}                      # Zeilen aus erd16/voice (gleicher Text, spart Credits)
L = []
for i, n in enumerate(NEW):
    if n is None:
        k = 8; L.append(dict(P5["lines"][k], spec=dict(type="comment"))); continue
    txt, say, sp = n; L.append(dict(text=txt, spec=dict(type=sp), **({"say": say} if say else {})))
json.dump(dict(P5, title="TikTok-Serie Bis zum Erdkern – Tag 15 (Deutsch)", voice="elevenlabs:Alexander - Deep TV Narrator (erd17/voice)", lines=L), open("project.json", "w"), indent=1, ensure_ascii=False)
NI = [i for i, n in enumerate(NEW) if n and i not in REUSE]
os.makedirs("tmpv", exist_ok=True); shutil.copy("build_voice.py", "tmpv/build_voice.py")
json.dump({"lines": [L[i] for i in NI]}, open("tmpv/project.json", "w"), ensure_ascii=False)
if len(sys.argv) > 1 and sys.argv[1] == "assemble":   # nach build_voice: voice/ zusammensetzen
    os.makedirs("voice", exist_ok=True); dn = json.load(open("tmpv/voice/durs.json")); wn = json.load(open("tmpv/voice/words.json"))
    d6 = json.load(open("../erd16/voice/durs.json")); w6 = json.load(open("../erd16/voice/words.json")); D, W = [], []
    for i, n in enumerate(NEW):
        if i in REUSE: k = REUSE[i]; shutil.copy(f"../erd16/voice/{k:02d}.mp3", f"voice/{i:02d}.mp3"); D.append(d6[k]); W.append(w6[k])
        else: j = NI.index(i); shutil.copy(f"tmpv/voice/{j:02d}.mp3", f"voice/{i:02d}.mp3"); D.append(dn[j]); W.append(wn[j])
    # Wortzeiten an gemessene Pausen angepasst (silencedetect)
    def _fix(i, st):
        ws = [x[0] for x in W[i]]; en = st[1:] + [D[i] - .05]; W[i] = [[w, a, max(a + .1, b - .03)] for w, a, b in zip(ws, st, en)]
    _fix(0, [0, .22, .7, 1.2, 1.5, 1.65, 1.95, 2.15, 2.55, 3.2, 3.25, 3.8, 4.2, 4.45, 4.6, 5.0, 5.15, 5.35])
    _fix(2, [0, .3, .5, 1.02, 2.7])
    _fix(3, [0, .3, 1.12, 1.7, 2.58, 2.82, 3.54, 4.77, 4.98, 5.8, 6.0, 6.2])
    _fix(4, [0, .95, 1.63, 1.8, 2.48, 3.35])
    _fix(5, [0, .53, .68, .85, .95, 1.62, 1.84, 2.35, 2.6])
    _fix(7, [0, .55, 1.85, 3.62, 3.82, 3.98, 4.1, 4.4, 5.31, 6.25])
    _fix(8, [0, .38, 1.03, 2.7])
    _fix(9, [0, .3, .5, .7, 1.33, 1.6, 1.75, 1.9, 2.72, 3.3, 4.18, 4.35, 4.5])
    json.dump(D, open("voice/durs.json", "w")); json.dump(W, open("voice/words.json", "w"), ensure_ascii=False)
    for l, d in zip(L, D): print(round(d, 2), l["text"])
else:
    print(' <break time="1s"/> '.join(L[i].get("say", L[i]["text"]) for i in NI))
