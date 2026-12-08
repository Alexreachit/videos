# Short: the "300 million yen robbery" – Tokyo, 10 Dec 1968 (fake motorcycle cop, flare "bomb", never solved). c3 look.
# Sources (checked 2026-12-08):
# Wikipedia "300 million yen robbery": 10 Dec 1968, morning, next to Fuchu Prison; Nihon Shintaku Ginko (Kokubunji branch);
#   294,307,500 yen (~US$817,520) in metal boxes in the trunk = bonuses for Toshiba Fuchu factory workers; man in motorcycle police
#   uniform said a bomb was planted in the car (threat letters to the branch manager beforehand), crawled under the car, smoke + flames
#   from a lit flare, employees fled, he drove off in the car; 170,000 police, 110,000 names on suspect list; statute of limitations expired Dec 1975.
# MoneyWeek "10 December 1968: the 300 million yen robbery": four bank employees, motorcycle policeman, "dynamite" under the car,
#   ordinary flare, guards fled, ~170,000 police officers, 110,000 suspects, no arrest, unsolved.
# SCMP "Who was the mysterious motorcyclist behind infamous Japanese heist?" (2018): 294 million yen, winter bonuses for Toshiba
#   workers in Fuchu, fake Tokyo police motorcycle officer, flare dropped under the car, four employees fled, never identified.
# Unseen Japan "50 Years Later, Japan's Most Brazen Robbery Remains a Mystery": roadside stop "took all of three minutes",
#   more than 170,000 officers, 110,000 suspects, limitation lapsed 10 Dec 1975, loss covered by insurance, workers got their bonuses.
# Not used: identity theories, suicide of a suspect, exact time of day, weather.
import json, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
L = []
def A(t, s, **k): L.append(dict(text=t, spec=s, **k))
A("Why you should never trust this police officer.", dict(shot="hero"))
A("Tokyo, 1968. A bank car carries almost three hundred million yen.", dict(shot="drive"))
A("Suddenly, a motorcycle cop waves it down.", dict(shot="stop"))
A("He shouts: there's a bomb under your car!", dict(shot="bomb"))
A("He crawls underneath, and smoke pours out.", dict(shot="smoke"))
A("The four bank workers run for their lives.", dict(shot="run"))
A("Three minutes later, the cop and the money are gone!", dict(shot="gone", cut=True))
A("The bomb was a road flare. The cop was fake.", dict(shot="flare"))
A("A hundred and seventy thousand cops hunted him.", dict(shot="hunt"))
A("Seven years later, the case expired. He was never found.", dict(shot="never"))
A("So, would you have stopped?", dict(shot="end", choice=True))
P = dict(title="Short: 300 million yen robbery, Tokyo 1968 (c3 look)",
         _sources=open(__file__).read().split("import json")[0].replace("# ", "").strip(),
         size=[1080, 1920], fps=30, scene="scene.html", voice="en-US-AndrewMultilingualNeural", rate="+16%",
         lead=0.05, gap=0.1, tail=0.4, crf=20, music=dict(style="suspense", bpm=140, gain=0.24, duck_ratio=2),
         sfx_vary=True, sfx_gain=0.5, lines=L)
json.dump(P, open("project.json", "w"), indent=1, ensure_ascii=False)
print(len(L), "lines", sum(len(l["text"].split()) for l in L), "words")
