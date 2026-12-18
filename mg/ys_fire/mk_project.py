# YouTube Short: Why a fleet of 1,000 ships feared 15 old wrecks (Rus attack on Constantinople, 941)
# Stil: Gemini-2D-Illustrationen in Ebenen + Parallax/Puppet-Animation (Vorlage ys_pigs / ys_rope)
# Sources (checked 2026-12-18):
# Wikipedia "Rus'-Byzantine War (941-944)": May 941; Liudprand gives 1,000 ships ("most credible" per modern historians, 10,000 in other sources -> not used);
#   15 retired ships fitted out with throwers of Greek fire fore and aft; Greek fire hurled through tubes; "The Rus', seeing the flames, jumped overboard,
#   preferring water to fire" (Liudprand, from his step-father who was envoy in Constantinople).
# Liutprand of Cremona, Antapodosis V.15 (via azbyka.ru commentary): main fleet away fighting elsewhere; emperor had the half-ruined chelandia repaired
#   and fire-throwers put at bow, stern and sides; Igor wanted to take the Greeks alive.
# World History Encyclopedia "Greek Fire": bronze tubes with syphon pump; "burned especially well on water"; "the formula has long been lost";
#   941 Romanos I used it against the attacking Rus fleet.
# Not used: 10,000 ships, lightning from heaven, executions of prisoners, commander names besides Igor/Romanos.
import json, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
L = []
def A(t, s, **k): L.append(dict(text=t, spec=s, **k))
A("Why a fleet of a thousand ships was terrified of fifteen old wrecks.", dict(shot="hook", mood="tense"))
A("In 941, Prince Igor and the Rus sail on Constantinople.", dict(shot="igor"))
A("A writer of the time says: more than a thousand ships.", dict(shot="fleet"))
A("But the emperor's navy is far away. Only fifteen rotting old ships are left.", dict(shot="emperor"))
A("So he has them patched up, and fitted with strange bronze tubes.", dict(shot="dock"))
A("Igor's ships surround them. He wants the Greeks alive.", dict(shot="surround"))
A("Then the tubes open fire!", dict(shot="fire", cut=True))
A("A fire that keeps burning on the water.", dict(shot="burn"))
A("The Rus jump overboard. They choose the sea over the flames.", dict(shot="jump"))
A("And the recipe for that fire is lost to this day.", dict(shot="lost"))
A("Would you have jumped?", dict(shot="end"))
P = dict(title="Short: Greek fire vs. the Rus fleet 941 (Gemini 2.5D layers)",
         _sources=open(__file__).read().split("import json")[0].replace("# ", "").strip(),
         size=[1080, 1920], fps=30, scene="scene.html", voice="en-US-AndrewMultilingualNeural", rate="+16%",
         lead=0.05, gap=0.1, tail=0.4, crf=20, music=dict(style="cinematic", bpm=100, gain=0.22, duck_ratio=2),
         sfx_vary=True, sfx_gain=0.5, lines=L)
json.dump(P, open("project.json", "w"), indent=1, ensure_ascii=False)
print(len(L), "lines", sum(len(l["text"].split()) for l in L), "words")
