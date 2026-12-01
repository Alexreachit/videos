# TikTok-Serie "Bis zum Erdkern" – Tag 14 (Aufbau von Alex freigegeben 2026-12-01: Riesenbombe 100 km im Hook gezeigt, Explosion bei ca. 2/3; Elias zuendet; Mamuel/Elias/m. dabei).
# Zahlen (Alex, Tag-13-Video): 97 Likes, 42 Shares -> 97 + 42*5 = 307 Schaufeln. Follower 908 + 77 = 985 (983 graben). Neuester Follower (ausgedacht): kaboom_kai.
# 983 * 307 * 0,2 m = 60.356,2 m; Blake 88 m; Emilio 88 m; Riesenbohrer 10.000 m; Bombe 100.000 m
# -> heute 170.532,2 m (170,5 km). Gesamt 251.624,3 + 170.532,2 = 422.156,5 m (422,2 km). Rest 6.370 - 422,16 = 5.947,8 km.
import json, os, shutil, sys
os.chdir(os.path.dirname(os.path.abspath(__file__)))
P5 = json.load(open("../erd07/project.json"))
NEW = [("Tag 14: Wir graben ein Loch bis zum Erdkern – und heute wird gesprengt!", "Tag vierzehn: Wir graben ein Loch bis zum Erdkern! Und heute wird gesprengt!", "intro"),
       ("Folgen: Arbeiter. Like: Schaufel. Share: fünf Schaufeln!", None, "rules"),
       ("Wir sind jetzt 985 Arbeiter!", "Wir sind jetzt neunhundertfünfundachtzig Arbeiter!", "count"),
       ("Neu dabei: kaboom_kai! Und Mamuel, Elias und m.: Ihr seid dabei!", "Neu dabei: Kabuum Kai! Und Mamuel, Elias und Emm: Ihr seid dabei!", "newest"),
       ("97 Likes, 42 Shares: 307 Schaufeln!", "Siebenundneunzig Likes, zweiundvierzig Shares: dreihundertsieben Schaufeln!", "calc"),
       ("Elias, du hast es verdient: Du zündest die Bombe!", None, "drill"),
       ("Achtung! Drei, zwei, eins!", None, "turbo"),
       ("Heute 170,5 Kilometer. Jetzt sind wir über 422 Kilometer tief!", "Heute hundertsiebzig Komma fünf Kilometer. Jetzt sind wir über vierhundertzweiundzwanzig Kilometer tief!", "desc"),
       ("Noch über 5.947 Kilometer!", "Noch über fünftausendneunhundertsiebenundvierzig Kilometer!", "earth"),
       None]
L = []
for i, n in enumerate(NEW):
    if n is None:
        k = 8; L.append(dict(P5["lines"][k], spec=dict(type="comment"))); continue
    txt, say, sp = n; L.append(dict(text=txt, spec=dict(type=sp), **({"say": say} if say else {})))
json.dump(dict(P5, title="TikTok-Serie Bis zum Erdkern – Tag 14 (Deutsch)", voice="elevenlabs:Alexander - Deep TV Narrator (erd16/voice; Zeile 9 aus erd07)", lines=L), open("project.json", "w"), indent=1, ensure_ascii=False)
NI = [i for i, n in enumerate(NEW) if n]
os.makedirs("tmpv", exist_ok=True); shutil.copy("build_voice.py", "tmpv/build_voice.py")
json.dump({"lines": [L[i] for i in NI]}, open("tmpv/project.json", "w"), ensure_ascii=False)
if len(sys.argv) > 1 and sys.argv[1] == "assemble":   # nach build_voice: voice/ zusammensetzen
    os.makedirs("voice", exist_ok=True); dn = json.load(open("tmpv/voice/durs.json")); wn = json.load(open("tmpv/voice/words.json"))
    d5 = json.load(open("../erd07/voice/durs.json")); w5 = json.load(open("../erd07/voice/words.json")); D, W = [], []
    for i, n in enumerate(NEW):
        if n is None: k = 8; shutil.copy(f"../erd07/voice/{k:02d}.mp3", f"voice/{i:02d}.mp3"); D.append(d5[k]); W.append(w5[k])
        else: j = NI.index(i); shutil.copy(f"tmpv/voice/{j:02d}.mp3", f"voice/{i:02d}.mp3"); D.append(dn[j]); W.append(wn[j])
    # Wortzeiten an gemessene Pausen angepasst (silencedetect)
    def _fix(i, st):
        ws = [x[0] for x in W[i]]; en = st[1:] + [D[i] - .05]; W[i] = [[w, a, max(a + .1, b - .03)] for w, a, b in zip(ws, st, en)]
    _fix(0, [0, .3, 1.1, 1.3, 1.6, 1.75, 2.12, 2.35, 2.55, 3.0, 3.34, 3.62, 3.95, 4.15])
    _fix(3, [0, .28, .88, 2.11, 2.3, 2.65, 3.05, 3.3, 4.28, 4.5, 4.7])
    _fix(5, [0, .4, .55, .78, .93, 1.77, 1.95, 2.38, 2.55])
    _fix(6, [0, 1.21, 1.56, 1.9])
    json.dump(D, open("voice/durs.json", "w")); json.dump(W, open("voice/words.json", "w"), ensure_ascii=False)
    for l, d in zip(L, D): print(round(d, 2), l["text"])
else:
    print(' <break time="1s"/> '.join(L[i].get("say", L[i]["text"]) for i in NI))
