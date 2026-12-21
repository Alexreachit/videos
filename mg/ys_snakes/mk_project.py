# YouTube Short: Why an entire navy was terrified of clay pots (Hannibal's snake jars, Bithynia vs. Pergamon, ~2,200 years ago)
# Stil: Gemini-2D-Illustrationen in Ebenen + Parallax/Puppet-Animation (Vorlage ys_geese)
# Sources (checked 2026-12-21), see mg/research_snakes.md:
# Cornelius Nepos, Hannibal 10: Hannibal at the court of King Prusias of Bithynia, at war with Eumenes II of Pergamon (Rome's ally, stronger);
#   outnumbered at sea, he had as many venomous snakes as possible collected alive and put into earthenware jars;
#   ordered all ships to attack only Eumenes' ship, promised a reward.
# Nepos, Hannibal 11: before the battle a herald in a boat brings a letter to the king (everyone thinks of peace), points out the king's ship;
#   the letter contains only mockery; Eumenes' ship is attacked by all, the king flees to the shore;
#   jars are thrown at the other ships, at first the sailors laugh; then they see their ships full of snakes, terrified, they turn and flee.
#   Hannibal won by cleverness rather than force.
# Not used: catapults, exact year, ship numbers, snake species, Hannibal's eye.
import json, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
L = []
def A(t, s, **k): L.append(dict(text=t, spec=s, **k))
A("Why an entire navy was terrified of clay pots.", dict(shot="hook", mood="tense"))
A("About 2,200 years ago, Hannibal, Rome's most feared enemy, is on the run.", dict(shot="court"))
A("Now he fights for a small kingdom, against a much bigger navy.", dict(shot="fleets"))
A("So he has poisonous snakes caught alive, and sealed in clay pots.", dict(shot="pots"))
A("Before the battle, he sends the enemy king a letter.", dict(shot="herald"))
A("It's just a joke, but now Hannibal knows which ship is the king's.", dict(shot="mark"))
A("All his ships attack that one ship, and the king flees.", dict(shot="attack"))
A("Then the pots start flying, and the enemy sailors laugh.", dict(shot="laugh"))
A("Until the pots break, and the decks are full of snakes!", dict(shot="snakes", cut=True))
A("Terrified, the whole fleet turns and runs.", dict(shot="flee"))
A("Would you have laughed too?", dict(shot="end"))
P = dict(title="Short: Hannibal's snake pots (Gemini 2.5D layers)",
         _sources=open(__file__).read().split("import json")[0].replace("# ", "").strip(),
         size=[1080, 1920], fps=30, scene="scene.html", voice="en-US-AndrewMultilingualNeural", rate="+16%",
         lead=0.05, gap=0.1, tail=0.4, crf=20, music=dict(style="cinematic", bpm=100, gain=0.22, duck_ratio=2),
         sfx_vary=True, sfx_gain=0.5, lines=L)
json.dump(P, open("project.json", "w"), indent=1, ensure_ascii=False)
print(len(L), "lines", sum(len(l["text"].split()) for l in L), "words")
