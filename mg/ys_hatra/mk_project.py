# YouTube Short: Why a Roman emperor lost to a swarm of bugs (Siege of Hatra, Septimius Severus, ~1,800 years ago)
# Stil: Gemini-2D-Illustrationen in Ebenen + Parallax/Puppet-Animation (Vorlage ys_snakes)
# Sources (checked 2026-12-22), see mg/research_hatra.md:
# Herodian 3.9.3-4: Severus besieged Hatra, a city on top of a mountain, with a high strong wall manned by many archers; Romans used engines of every type.
# Herodian 3.9.5: defenders threw stones and arrows; they made clay pots and filled them with winged insects, little poisonous flying creatures;
#   the insects flew into the Romans' eyes and onto every unprotected part of the body, biting and stinging.
# Herodian 3.9.6: the air was intolerable, stifling from the hot sun; disease killed more Romans than the enemy.
# Herodian 3.9.7: Severus led his troops away unsuccessful, fearing he would lose his entire army.
# Not used: scorpions (not in Herodian), exact year (two sieges 197/198), troop numbers, Cassius Dio naphtha story.
import json, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
L = []
def A(t, s, **k): L.append(dict(text=t, spec=s, **k))
A("Why a Roman emperor lost to a swarm of bugs.", dict(shot="hook", mood="tense"))
A("About 1,800 years ago, Emperor Septimius Severus attacks Hatra, a desert city on a mountain.", dict(shot="city"))
A("Its walls are high and strong, and full of archers.", dict(shot="walls"))
A("The Romans throw every siege machine they have at it.", dict(shot="siege"))
A("Then the defenders start dropping clay pots.", dict(shot="drop"))
A("And inside, an ancient writer says, are swarms of little poisonous flying insects!", dict(shot="swarm", cut=True))
A("They fly into the soldiers' eyes, and sting every bit of bare skin.", dict(shot="sting"))
A("On top of that, the heat is brutal, and sickness kills more Romans than the enemy.", dict(shot="heat"))
A("So the emperor gives up, afraid of losing his whole army.", dict(shot="retreat"))
A("Beaten by bugs. Would you have kept climbing?", dict(shot="end"))
P = dict(title="Short: Hatra insect pots (Gemini 2.5D layers)",
         _sources=open(__file__).read().split("import json")[0].replace("# ", "").strip(),
         size=[1080, 1920], fps=30, scene="scene.html", voice="en-US-AndrewMultilingualNeural", rate="+16%",
         lead=0.05, gap=0.1, tail=0.4, crf=20, music=dict(style="cinematic", bpm=100, gain=0.22, duck_ratio=2),
         sfx_vary=True, sfx_gain=0.5, lines=L)
json.dump(P, open("project.json", "w"), indent=1, ensure_ascii=False)
print(len(L), "lines", sum(len(l["text"].split()) for l in L), "words")
