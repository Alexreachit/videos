# YouTube Short: Why Roman soldiers were terrified of a rope (Archimedes, siege of Syracuse 213-212 BC)
# Neuer Stil (Alex 13.12.2026): Gemini-2D-Illustrationen in Ebenen + Parallax/Puppet-Animation, erzaehlte Geschichte.
# Sources (checked 2026-12-14):
# Plutarch, Life of Marcellus 14-17 (Loeb transl., via math.nyu.edu/Archimedes/Siege/Plutarch.html): Romans attacked Syracuse by land and sea;
#   Archimedes' engines hurled stones; ships "lifted up into the air by an iron hand or beak like a crane's beak", set on end and plunged to the bottom;
#   Marcellus jested: must we give up fighting "this geometrical Briareus" (hundred-handed giant of myth) who plays pitch-and-toss with our ships;
#   Romans became so fearful that "if they did but see a little rope or a piece of wood from the wall" they cried out that Archimedes was
#   training some engine upon them and fled; Marcellus "desisted from conflicts and assaults, putting all his hope in a long siege".
# Wikipedia "Siege of Syracuse (213-212 BC)": siege spring 213 - autumn 212 BC, Marcus Claudius Marcellus; Claw of Archimedes = crane with hook that
#   lifted ships out of the sea and dropped them (burning mirrors = legend -> NOT used).
# MacTutor (St Andrews) "Archimedes of Syracuse": 287-212 BC, war machines against Marcellus, ships lifted by an iron hand.
# Not used: burning mirrors, "don't disturb my circles", exact troop/ship numbers, Archimedes' death.
import json, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
L = []
def A(t, s, **k): L.append(dict(text=t, spec=s, **k))
A("Why Roman soldiers were terrified of a rope.", dict(shot="hook", mood="tense"))
A("213 BC. Rome's fleet attacks the city of Syracuse.", dict(shot="fleet"))
A("But behind its walls lives one old genius: Archimedes.", dict(shot="arch"))
A("He builds giant cranes with an iron claw.", dict(shot="claw"))
A("The claw grabs Roman ships and lifts them out of the sea...", dict(shot="lift"))
A("...and drops them!", dict(shot="drop", cut=True))
A("The Roman general says he's fighting a hundred-handed giant.", dict(shot="general"))
A("Soon, just a rope or a beam on the wall makes his soldiers panic.", dict(shot="panic"))
A("They cry that Archimedes is aiming a machine at them, and run!", dict(shot="run"))
A("Rome gives up storming the walls and waits instead.", dict(shot="camp"))
A("Would you have climbed that wall?", dict(shot="end"))
P = dict(title="Short: Archimedes - Roman soldiers afraid of a rope (Gemini 2.5D layers)",
         _sources=open(__file__).read().split("import json")[0].replace("# ", "").strip(),
         size=[1080, 1920], fps=30, scene="scene.html", voice="en-US-AndrewMultilingualNeural", rate="+16%",
         lead=0.05, gap=0.1, tail=0.4, crf=20, music=dict(style="cinematic", bpm=100, gain=0.22, duck_ratio=2),
         sfx_vary=True, sfx_gain=0.5, lines=L)
json.dump(P, open("project.json", "w"), indent=1, ensure_ascii=False)
print(len(L), "lines", sum(len(l["text"].split()) for l in L), "words")
