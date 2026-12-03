# Short "Prohibition" – alcohol banned 1920, 30,000+ speakeasies in New York, repeal 5 Dec 1933. c3 look. Publish 05.12.2026 (93rd anniversary of repeal).
# Sources (checked 2026-12-03):
# HISTORY.com "Prohibition" (history.com/topics/roaring-twents/prohibition): "Starting in January 1920, the United States became a dry country";
#   Al Capone "earned a staggering $60 million annually from bootleg operations and speakeasies"; 21st Amendment ratified December 5, 1933.
# HISTORY.com This Day in History, Dec 5 "21st Amendment is ratified; Prohibition ends": Utah 36th state; governments lost "billions in tax revenue";
#   bootleggers like Al Capone built criminal empires.
# The Mob Museum "Ninety Years Ago Today, Prohibition Ended at 2:32 p.m. Pacific Time": "In New York alone, experts estimate more than
#   30,000 speakeasies operated during Prohibition"; Utah ratified at 3:32 p.m. mountain time.
# Wikipedia "Prohibition in the United States": agents destroyed confiscated liquor (famous photos of liquor poured into sewers/gutters).
# Not used: the often quoted "$11 billion" lost taxes / "$300 million" enforcement (no primary source found), saloon counts before 1920.
import json, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
L = []
def A(t, s, **k): L.append(dict(text=t, spec=s, **k))
A("Why banning alcohol created thirty thousand secret bars.", dict(shot="hero"))
A("In January 1920, America made alcohol illegal.", dict(shot="ban"))
A("Saloons closed. Agents poured the booze into the gutters.", dict(shot="pour"))
A("But people kept drinking. They just went underground.", dict(shot="under"))
A("Behind unmarked doors, speakeasies opened.", dict(shot="door"))
A("In New York alone, experts estimate over 30,000!", dict(shot="count", cut=True))
A("Al Capone made about 60 million dollars a year.", dict(shot="capone"))
A("And the government lost billions in taxes.", dict(shot="tax"))
A("On December 5th, 1933, America made it legal again.", dict(shot="repeal"))
A("Would you have knocked on that door?", dict(shot="end", choice=True))
P = dict(title="Short: Prohibition – 30,000 secret bars (c3 look)",
         _sources=open(__file__).read().split("import json")[0].replace("# ", "").strip(),
         size=[1080, 1920], fps=30, scene="scene.html", voice="en-US-AndrewMultilingualNeural", rate="+16%",
         lead=0.05, gap=0.1, tail=0.4, crf=20, music=dict(style="suspense", bpm=140, gain=0.24, duck_ratio=2),
         sfx_vary=True, sfx_gain=0.5, lines=L)
json.dump(P, open("project.json", "w"), indent=1, ensure_ascii=False)
print(len(L), "lines", sum(len(l["text"].split()) for l in L), "words")
