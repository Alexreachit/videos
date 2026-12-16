# TikTok-Serie "Bis zum Erdkern" – Tag 19 (von Alex freigegeben 2026-12-16): Stand bleibt wie Tag 18 (keine neuen Follower/Likes/Shares erwaehnen).
# Spektakel: alle 1.198 Arbeiter bekommen Diamant-Schaufeln (Hook: Laster voller Diamant-Schaufeln; Huss Huss hat die erste; Tausch bei ~2/3).
# Probegraben: 1.198 x 10 Stiche x 0,6 m = 7.188 m (7,2 km). Gesamt 1.440.938,3 + 7.188 = 1.448.126,3 m (1.448,1 km). Rest 6.370 - 1.448,1 = 4.921,9 km.
import json, os, shutil, sys
os.chdir(os.path.dirname(os.path.abspath(__file__)))
P5 = json.load(open("../erd07/project.json"))
NEW = [("Tag 19: Wir graben ein Loch bis zum Erdkern! Joel und Konsti bringen 1.198 Diamant-Schaufeln!", "Tag neunzehn: Wir graben ein Loch bis zum Erdkern! Joel und Konsti bringen tausendeinhundertachtundneunzig Diamant-Schaufeln!", "intro"),
       ("Folgen: Arbeiter. Like: Schaufel. Share: fünf Schaufeln!", None, "rules"),
       ("Wir sind immer noch 1.198 Arbeiter!", "Wir sind immer noch tausendeinhundertachtundneunzig Arbeiter!", "count"),
       ("Huss Huss bekommt die erste Diamant-Schaufel! Und gleich sind alle anderen dran!", None, "newest"),
       ("Die neue Schaufel gräbt dreimal so viel: 60 statt 20 Zentimeter!", "Die neue Schaufel gräbt dreimal so viel: sechzig statt zwanzig Zentimeter!", "calc"),
       ("Louis drückt den Knopf: Alle tauschen gleichzeitig!", None, "drill"),
       ("Achtung! Drei, zwei, eins!", None, "turbo"),
       ("Probegraben: 7,2 Kilometer. Jetzt sind wir 1.448 Kilometer tief!", "Probegraben: sieben Komma zwei Kilometer. Jetzt sind wir tausendvierhundertachtundvierzig Kilometer tief!", "desc"),
       ("Noch über 4.921 Kilometer!", "Noch über viertausend neunhunderteinundzwanzig Kilometer!", "earth"),
       ("Was bauen wir als Nächstes? Schreib es in die Kommentare!", None, "comment")]
REUSE = {1: 1, 6: 6}                # Zeilen aus erd21/voice (gleicher Text, spart Credits)
L = []
for i, n in enumerate(NEW):
    txt, say, sp = n; L.append(dict(text=txt, spec=dict(type=sp), **({"say": say} if say else {})))
json.dump(dict(P5, title="TikTok-Serie Bis zum Erdkern – Tag 19 (Deutsch)", voice="elevenlabs:Alexander - Deep TV Narrator (erd21/voice)", lines=L), open("project.json", "w"), indent=1, ensure_ascii=False)
NI = [i for i, n in enumerate(NEW) if n and i not in REUSE]
os.makedirs("tmpv", exist_ok=True); shutil.copy("build_voice.py", "tmpv/build_voice.py")
json.dump({"lines": [L[i] for i in NI]}, open("tmpv/project.json", "w"), ensure_ascii=False)
if len(sys.argv) > 1 and sys.argv[1] == "assemble":   # nach build_voice: voice/ zusammensetzen
    os.makedirs("voice", exist_ok=True); dn = json.load(open("tmpv/voice/durs.json")); wn = json.load(open("tmpv/voice/words.json"))
    d6 = json.load(open("../erd20/voice/durs.json")); w6 = json.load(open("../erd20/voice/words.json")); D, W = [], []
    for i, n in enumerate(NEW):
        if i in REUSE: k = REUSE[i]; shutil.copy(f"../erd20/voice/{k:02d}.mp3", f"voice/{i:02d}.mp3"); D.append(d6[k]); W.append(w6[k])
        else: j = NI.index(i); shutil.copy(f"tmpv/voice/{j:02d}.mp3", f"voice/{i:02d}.mp3"); D.append(dn[j]); W.append(wn[j])
    # Wortzeiten an gemessene Pausen angepasst (silencedetect)
    def _fix(i, st):
        ws = [x[0] for x in W[i]]; en = st[1:] + [D[i] - .05]; W[i] = [[w, a, max(a + .1, b - .03)] for w, a, b in zip(ws, st, en)]
    _fix(0, [0, .35, 1.07, 1.35, 1.7, 1.9, 2.15, 2.35, 2.5, 3.19, 3.5, 3.7, 4.15, 4.5, 6.13])
    _fix(3, [0, .35, .7, 1.0, 1.15, 1.55, 2.97, 3.2, 3.45, 3.6, 3.85, 4.15])
    _fix(4, [0, .2, .45, .95, 1.41, 1.95, 2.2, 2.96, 3.4, 3.74, 4.2])
    _fix(5, [0, .7, .95, 1.05, 1.82, 2.05, 2.5])
    _fix(7, [0, 1.26, 2.3, 3.47, 3.75, 3.9, 4.23, 5.9, 6.4])
    _fix(9, [0, .4, .65, .85, 1.05, 2.31, 2.6, 2.75, 2.85, 3.05])
    json.dump(D, open("voice/durs.json", "w")); json.dump(W, open("voice/words.json", "w"), ensure_ascii=False)
    for l, d in zip(L, D): print(round(d, 2), l["text"])
else:
    print(' <break time="1s"/> '.join(L[i].get("say", L[i]["text"]) for i in NI))
