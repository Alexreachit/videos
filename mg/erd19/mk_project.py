# TikTok-Serie "Bis zum Erdkern" – Tag 17 (von Alex freigegeben 2026-12-12: "Brutale Boeller" – Joels LKW zurueck + Konsti mit 2 Anhaengern voller Riesen-Boeller (Hook),
# Kettenexplosion/Feuerwerk ca. 2/3; 2Takt Mani zuendet (Top-Kommentar); YAZAN + 2Takt Mani dabei; boeller_ben (ausgedacht) neuester Follower).
# Zahlen (Tag-16-Video): 29 Likes, 0 Shares -> 29 Schaufeln. Follower 1.047 + 7 = 1.054 (1.052 graben).
# 1.052 * 29 * 0,2 m = 6.101,6 m; Blake 88 m; Emilio 88 m; Riesenbohrer 10.000 m; Boeller 100.000 m
# -> heute 116.277,6 m (116,3 km). Gesamt 1.111.721,5 + 116.277,6 = 1.227.999,1 m (1.228,0 km). Rest 6.370 - 1.228,0 = 5.142,0 km.
import json, os, shutil, sys
os.chdir(os.path.dirname(os.path.abspath(__file__)))
P5 = json.load(open("../erd07/project.json"))
NEW = [("Tag 17: Wir graben ein Loch bis zum Erdkern! Joels LKW ist zurück – und Konsti hat zwei Anhänger voller Riesen-Böller!", "Tag siebzehn: Wir graben ein Loch bis zum Erdkern! Joels El-Ka-We ist zurück! Und Konsti hat zwei Anhänger voller Riesen-Böller!", "intro"),
       ("Folgen: Arbeiter. Like: Schaufel. Share: fünf Schaufeln!", None, "rules"),
       ("Wir sind jetzt 1.054 Arbeiter!", "Wir sind jetzt tausendvierundfünfzig Arbeiter!", "count"),
       ("Neu dabei: boeller_ben! Und YAZAN und 2Takt Mani: Ihr seid dabei!", "Neu dabei: Böller Ben! Und Yazan und Zwei-Takt Mani: Ihr seid dabei!", "newest"),
       ("29 Likes, 0 Shares: 29 Schaufeln!", "Neunundzwanzig Likes, null Shares: neunundzwanzig Schaufeln!", "calc"),
       ("2Takt Mani, du hast es verdient: Du zündest die Böller!", "Zwei-Takt Mani, du hast es verdient: Du zündest die Böller!", "drill"),
       ("Achtung! Drei, zwei, eins!", None, "turbo"),
       ("Heute 116,3 Kilometer. Jetzt sind wir 1.228 Kilometer tief!", "Heute hundertsechzehn Komma drei Kilometer. Jetzt sind wir tausendzweihundertachtundzwanzig Kilometer tief!", "desc"),
       ("Noch über 5.142 Kilometer!", "Noch über fünftausend einhundert zweiundvierzig Kilometer!", "earth"),
       ("Was sprengen wir als Nächstes? Schreib es in die Kommentare!", None, "comment")]
REUSE = {1: 1, 6: 6}                      # Zeilen aus erd16/voice (gleicher Text, spart Credits)
L = []
for i, n in enumerate(NEW):
    if n is None:
        k = 8; L.append(dict(P5["lines"][k], spec=dict(type="comment"))); continue
    txt, say, sp = n; L.append(dict(text=txt, spec=dict(type=sp), **({"say": say} if say else {})))
json.dump(dict(P5, title="TikTok-Serie Bis zum Erdkern – Tag 17 (Deutsch)", voice="elevenlabs:Alexander - Deep TV Narrator (erd19/voice)", lines=L), open("project.json", "w"), indent=1, ensure_ascii=False)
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
    _fix(0, [0, .38, 1.3, 1.55, 2.0, 2.15, 2.75, 3.0, 3.3, 4.8, 5.15, 5.6, 5.75, 6.1, 6.2, 6.45, 6.9, 7.05, 7.3, 7.85, 8.2])
    _fix(2, [0, .25, .45, 1.0, 2.4])
    _fix(3, [0, .35, 1.1, 2.1, 2.55, 2.95, 3.25, 3.95, 4.45, 4.65, 4.85])
    _fix(4, [0, .9, 1.7, 1.95, 2.75, 3.4])
    _fix(5, [.1, .6, 1.45, 1.6, 1.75, 1.85, 2.55, 2.75, 3.05, 3.2])
    _fix(7, [0, .3, 1.5, 2.85, 3.15, 3.35, 3.55, 5.05, 5.95])
    _fix(8, [0, .4, .85, 2.6])
    json.dump(D, open("voice/durs.json", "w")); json.dump(W, open("voice/words.json", "w"), ensure_ascii=False)
    for l, d in zip(L, D): print(round(d, 2), l["text"])
else:
    print(' <break time="1s"/> '.join(L[i].get("say", L[i]["text"]) for i in NI))
