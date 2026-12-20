# YouTube Short: Why ancient Rome punished its dogs and honored its geese (Gauls attack the Capitol, ~390 BC)
# Stil: Gemini-2D-Illustrationen in Ebenen + Parallax/Puppet-Animation (Vorlage ys_fire)
# Sources (checked 2026-12-20), see mg/research_geese.md:
# Livy 5.47: night climb up the cliff, sentries and even the dogs not woken; sacred geese of Juno, spared despite the scarcity of food, cackle;
#   Marcus Manlius wakes, knocks the first Gaul down with the boss of his shield.
# Wikipedia "Supplicia canum": annual procession: geese decked in gold and purple carried on a litter; dogs punished (hung on a fork/cross, Pliny/Servius) for not barking.
# World History Encyclopedia "The Sack of Rome by the Gauls, 390 BCE": Gauls burned the city, Romans held only the Capitol.
# Not used: execution of the sentry, ransom/Brennus, August 3 date, numbers.
import json, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
L = []
def A(t, s, **k): L.append(dict(text=t, spec=s, **k))
A("Why ancient Rome punished its dogs, and honored its geese.", dict(shot="hook", mood="tense"))
A("Around 390 BC, the Gauls burn Rome.", dict(shot="burn"))
A("The last Romans hold one steep hill: the Capitol.", dict(shot="hill"))
A("They are starving, but they never touch the sacred geese of Juno.", dict(shot="hungry"))
A("One dark night, the Gauls climb the cliff in total silence.", dict(shot="climb"))
A("The guards don't notice. Even the dogs stay asleep.", dict(shot="sleep"))
A("But the geese wake up!", dict(shot="honk", cut=True))
A("Their honking wakes a soldier named Marcus Manlius.", dict(shot="wake"))
A("He slams his shield into the first Gaul, and knocks him off the cliff.", dict(shot="fall"))
A("Ancient writers say: every year after, Rome carried geese in gold and purple.", dict(shot="parade"))
A("And the dogs? They were punished.", dict(shot="dogs"))
A("Team goose, or team dog?", dict(shot="end"))
P = dict(title="Short: The geese of the Capitol (Gemini 2.5D layers)",
         _sources=open(__file__).read().split("import json")[0].replace("# ", "").strip(),
         size=[1080, 1920], fps=30, scene="scene.html", voice="en-US-AndrewMultilingualNeural", rate="+16%",
         lead=0.05, gap=0.1, tail=0.4, crf=20, music=dict(style="cinematic", bpm=100, gain=0.22, duck_ratio=2),
         sfx_vary=True, sfx_gain=0.5, lines=L)
json.dump(P, open("project.json", "w"), indent=1, ensure_ascii=False)
print(len(L), "lines", sum(len(l["text"].split()) for l in L), "words")
