# TikTok-Serie "Bis zum Erdkern" – Tag 18 (von Alex freigegeben 2026-12-14): Hook = Joel + Konsti bringen 30.000 kleine Sprengsaetze
# (Top-Kommentar Louis "30 tausend kleine Sprengstoff", 4 Likes), Louis zuendet; neuester Follower "Huss Huss" (Kommentar "Schaufel"),
# Trend-Gag "huss, huss, huss" (TikTok-Meme Nov. 2026: gehauchtes Keuchen beim Training).
# Zahlen (Tag-17-Video, Screenshot 14.12.): 241 Likes, 21 Shares -> 241 + 105 = 346 Schaufeln. Follower 1.054 + 144 neue = 1.198 (1.196 graben).
# 1.196 * 346 * 0,2 m = 82.763,2 m; Blake 88 m; Emilio 88 m; Riesenbohrer 10.000 m; 30.000 Sprengsaetze x 4 m = 120.000 m
# -> heute 212.939,2 m (212,9 km). Gesamt 1.227.999,1 + 212.939,2 = 1.440.938,3 m (1.440,9 km). Rest 6.370 - 1.440,9 = 4.929,1 km.
import json, os, shutil, sys
os.chdir(os.path.dirname(os.path.abspath(__file__)))
P5 = json.load(open("../erd07/project.json"))
NEW = [("Tag 18: Wir graben ein Loch bis zum Erdkern! Joel und Konsti bringen 30.000 kleine Sprengsätze!", "Tag achtzehn: Wir graben ein Loch bis zum Erdkern! Joel und Konsti bringen dreißigtausend kleine Sprengsätze!", "intro"),
       ("Folgen: Arbeiter. Like: Schaufel. Share: fünf Schaufeln!", None, "rules"),
       ("Wir sind jetzt 1.198 Arbeiter!", "Wir sind jetzt tausendeinhundertachtundneunzig Arbeiter!", "count"),
       ("Neu dabei: Huss Huss! Und alle graben mit: Huss, huss, huss!", "Neu dabei: Huss Huss! Und alle graben mit: Hhuss... hhuss... hhuss!", "newest"),
       ("241 Likes, 21 Shares: 346 Schaufeln!", "Zweihunderteinundvierzig Likes, einundzwanzig Shares: dreihundertsechsundvierzig Schaufeln!", "calc"),
       ("Louis, dein Kommentar hat gewonnen: Du zündest die Sprengsätze!", None, "drill"),
       ("Achtung! Drei, zwei, eins!", None, "turbo"),
       ("Heute 212,9 Kilometer. Jetzt sind wir 1.441 Kilometer tief!", "Heute zweihundertzwölf Komma neun Kilometer. Jetzt sind wir tausendvierhunderteinundvierzig Kilometer tief!", "desc"),
       ("Noch über 4.929 Kilometer!", "Noch über viertausend neunhundertneunundzwanzig Kilometer!", "earth"),
       ("Was sprengen wir als Nächstes? Schreib es in die Kommentare!", None, "comment")]
REUSE = {1: 1, 6: 6, 9: 9}                # Zeilen aus erd20/voice (gleicher Text, spart Credits)
L = []
for i, n in enumerate(NEW):
    txt, say, sp = n; L.append(dict(text=txt, spec=dict(type=sp), **({"say": say} if say else {})))
json.dump(dict(P5, title="TikTok-Serie Bis zum Erdkern – Tag 18 (Deutsch)", voice="elevenlabs:Alexander - Deep TV Narrator (erd20/voice)", lines=L), open("project.json", "w"), indent=1, ensure_ascii=False)
NI = [i for i, n in enumerate(NEW) if n and i not in REUSE]
os.makedirs("tmpv", exist_ok=True); shutil.copy("build_voice.py", "tmpv/build_voice.py")
json.dump({"lines": [L[i] for i in NI]}, open("tmpv/project.json", "w"), ensure_ascii=False)
if len(sys.argv) > 1 and sys.argv[1] == "assemble":   # nach build_voice: voice/ zusammensetzen
    os.makedirs("voice", exist_ok=True); dn = json.load(open("tmpv/voice/durs.json")); wn = json.load(open("tmpv/voice/words.json"))
    d6 = json.load(open("../erd19/voice/durs.json")); w6 = json.load(open("../erd19/voice/words.json")); D, W = [], []
    for i, n in enumerate(NEW):
        if i in REUSE: k = REUSE[i]; shutil.copy(f"../erd19/voice/{k:02d}.mp3", f"voice/{i:02d}.mp3"); D.append(d6[k]); W.append(w6[k])
        else: j = NI.index(i); shutil.copy(f"tmpv/voice/{j:02d}.mp3", f"voice/{i:02d}.mp3"); D.append(dn[j]); W.append(wn[j])
    # Wortzeiten an gemessene Pausen angepasst (silencedetect)
    def _fix(i, st):
        ws = [x[0] for x in W[i]]; en = st[1:] + [D[i] - .05]; W[i] = [[w, a, max(a + .1, b - .03)] for w, a, b in zip(ws, st, en)]
    _fix(0, [0, .35, .99, 1.3, 1.65, 1.85, 2.1, 2.3, 2.45, 3.03, 3.4, 3.6, 4.1, 4.5, 5.35, 5.75])
    _fix(3, [0, .45, 1.28, 1.86, 2.55, 2.8, 3.05, 3.35, 3.82, 4.42, 5.04])
    _fix(4, [0, 1.3, 2.36, 3.1, 4.08, 5.4])
    _fix(7, [0, .45, 1.5, 3.45, 3.85, 4.0, 4.2, 5.3, 5.85])
    json.dump(D, open("voice/durs.json", "w")); json.dump(W, open("voice/words.json", "w"), ensure_ascii=False)
    for l, d in zip(L, D): print(round(d, 2), l["text"])
else:
    print(' <break time="1s"/> '.join(L[i].get("say", L[i]["text"]) for i in NI))
