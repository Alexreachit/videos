# TikTok-Serie "Bis zum Erdkern" – Tag 16 (von Alex freigegeben 2026-12-05: ATOMBOMBE 500 km im Hook, Explosion ca. 2/3; Jayden zuendet (Top-Kommentar), MARV1N daneben;
# atom_anton (ausgedacht) neuester Follower; MARV1N, JD, GTA6 dabei). ElevenLabs nur 100 Credits -> nur 4 kurze Saetze neu, Rest wiederverwendet oder nur als Text.
# Zahlen (Tag-15-Video): 32 Likes, 1 Share -> 32 + 5 = 37 Schaufeln. Follower 1.027 + 20 = 1.047 (1.045 graben).
# 1.045 * 37 * 0,2 m = 7.733 m; Blake 88 m; Emilio 88 m; Riesenbohrer 10.000 m; Atombombe 500.000 m
# -> heute 517.909 m (517,9 km). Gesamt 593.812,5 + 517.909 = 1.111.721,5 m (1.111,7 km). Rest 6.370 - 1.111,72 = 5.258,3 km.
import json, os, shutil, subprocess, sys
os.chdir(os.path.dirname(os.path.abspath(__file__)))
P5 = json.load(open("../erd07/project.json"))
RAW = "tmpv/raw16.mp3"   # "Tag sechzehn! | Heute zuenden wir die Atombombe! | Jayden, du zuendest! | Ueber tausend Kilometer tief!"
NEW = [("Tag 16: Wir graben ein Loch bis zum Erdkern – heute zünden wir die Atombombe!", "intro"),
       ("Folgen: Arbeiter. Like: Schaufel. Share: fünf Schaufeln!", "rules"),
       ("Wir sind jetzt 1.047 Arbeiter!", "count"),
       ("Neu dabei: atom_anton! Und MARV1N, JD und GTA6: Ihr seid dabei!", "newest"),
       ("32 Likes, 1 Share: 37 Schaufeln!", "calc"),
       ("Jayden, du zündest!", "drill"),
       ("Achtung! Drei, zwei, eins!", "turbo"),
       ("Heute 517,9 Kilometer. Über 1.000 Kilometer tief!", "desc"),
       ("Noch über 5.258 Kilometer!", "earth"),
       ("Was brauchen wir als Nächstes? Schreib es in die Kommentare!", "comment")]
L = [dict(text=t, spec=dict(type=sp)) for t, sp in NEW]
json.dump(dict(P5, title="TikTok-Serie Bis zum Erdkern – Tag 16 (Deutsch)", voice="elevenlabs:Alexander - Deep TV Narrator (erd18/voice, teils wiederverwendet)", lines=L), open("project.json", "w"), indent=1, ensure_ascii=False)
def sh(*a): subprocess.run(a, check=True, capture_output=True)
def cut(src, a, b, out): sh("ffmpeg", "-y", "-v", "error", "-i", src, "-ss", str(a), "-to", str(b), "-ar", "44100", "-ac", "1", out)
def sil(d, out): sh("ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", str(d), out)
def cat(parts, out):
    open("tmpv/cat.txt", "w").write("".join(f"file '{os.path.abspath(p)}'\n" for p in parts))
    sh("ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", "tmpv/cat.txt", "-ar", "44100", "-ac", "1", "-b:a", "160k", out)
def even(text, t0, t1):   # Woerter gleichmaessig auf [t0, t1] verteilen (fuer stumme Textzeilen)
    ws = text.split(); n = len(ws); d = (t1 - t0) / n; return [[w, round(t0 + k * d, 3), round(t0 + (k + 1) * d - .03, 3)] for k, w in enumerate(ws)]
os.makedirs("voice", exist_ok=True); T = "tmpv"
D, W = [], []
w17 = json.load(open("../erd17/voice/words.json")); d17 = json.load(open("../erd17/voice/durs.json"))
w07 = json.load(open("../erd07/voice/words.json")); d07 = json.load(open("../erd07/voice/durs.json"))
# 0: "Tag sechzehn!" (neu) + "Wir graben ein Loch bis zum Erdkern!" (aus erd17) + "Heute zuenden wir die Atombombe!" (neu)
cut(RAW, 0, 1.0, f"{T}/a.wav"); sil(.12, f"{T}/s1.wav"); cut("../erd17/voice/00.mp3", .62, 3.18, f"{T}/b.wav"); sil(.2, f"{T}/s2.wav"); cut(RAW, 1.2, 2.83, f"{T}/c.wav")
cat([f"{T}/a.wav", f"{T}/s1.wav", f"{T}/b.wav", f"{T}/s2.wav", f"{T}/c.wav"], "voice/00.mp3")
o = 1.12 - .62
W.append([["Tag", 0, .3], ["16:", .32, .95]] + [[w, round(a + o, 3), round(b + o, 3)] for w, a, b in w17[0][2:9]] + [["–", 3.6, 3.65], ["heute", 3.7, 3.98], ["zünden", 4.0, 4.3], ["wir", 4.32, 4.45], ["die", 4.47, 4.6], ["Atombombe!", 4.62, 5.3]]); D.append(1.0 + .12 + 2.56 + .2 + 1.63)
shutil.copy("../erd17/voice/01.mp3", "voice/01.mp3"); D.append(d17[1]); W.append(w17[1])
sil(2.6, "voice/02.mp3"); D.append(2.6); W.append(even(NEW[2][0], .1, 2.3))
sil(5.2, "voice/03.mp3"); D.append(5.2); _t3 = [.1, .45, .9, 2.5, 2.8, 3.3, 3.55, 3.8, 4.3, 4.5, 4.7, 5.1]; _w3 = NEW[3][0].split()
W.append([[w, _t3[k], _t3[k + 1] - .03] for k, w in enumerate(_w3)])
sil(3.6, "voice/04.mp3"); D.append(3.6); W.append(even(NEW[4][0], .1, 3.3))
cut(RAW, 2.95, 4.03, f"{T}/j.wav"); sil(1.9, f"{T}/s3.wav"); cat([f"{T}/j.wav", f"{T}/s3.wav"], "voice/05.mp3"); D.append(1.08 + 1.9)
W.append([["Jayden,", 0, .5], ["du", .55, .68], ["zündest!", .7, 1.05]])
shutil.copy("../erd17/voice/06.mp3", "voice/06.mp3"); D.append(d17[6]); W.append(w17[6])
sil(2.4, f"{T}/s4.wav"); cut(RAW, 4.12, 5.8, f"{T}/u.wav"); sil(.6, f"{T}/s5.wav"); cat([f"{T}/s4.wav", f"{T}/u.wav", f"{T}/s5.wav"], "voice/07.mp3"); D.append(2.4 + 1.68 + .6)
W.append(even("Heute 517,9 Kilometer.", .1, 2.2) + [["Über", 2.43, 2.75], ["1.000", 2.78, 3.3], ["Kilometer", 3.32, 3.75], ["tief!", 3.78, 4.05]])
sil(2.8, "voice/08.mp3"); D.append(2.8); W.append(even(NEW[8][0], .1, 2.5))
shutil.copy("../erd07/voice/08.mp3", "voice/09.mp3"); D.append(d07[8]); W.append(w07[8])
json.dump(D, open("voice/durs.json", "w")); json.dump(W, open("voice/words.json", "w"), ensure_ascii=False)
for l, d in zip(L, D): print(round(d, 2), l["text"])
