# Short "Big Maple Leaf" – 100 kg gold coin stolen from Berlin's Bode Museum (27 March 2017). First short in the c3 look.
# Sources (checked 2026-12-01):
# Smithsonian Magazine "Berlin Court Sends Three Suspects to Prison for Theft of Giant Gold Coin" (smithsonianmag.com/smart-news/
#   berlin-court-sends-3-suspects-prison-theft-giant-gold-coin-180974261/): early hours of March 27, 2017; Royal Canadian Mint 2007
#   "Big Maple Leaf", 221 lb, 99.999 % gold, valued at more than $4 million; thieves followed the tracks of an old overpass, entered
#   through a window, smashed the case with an axe; coin moved by skateboard and wheelbarrow to a park with a getaway car; inside job
#   with a childhood friend hired as a museum security guard; gold particles on the men's clothing; cousins 4.5 years, guard
#   3 years 4 months (three convicted, fourth acquitted); thieves believed to have broken down, melted and sold the coin.
# NPR 10.01.2019 "Trial For Suspects Accused Of Stealing 220-Pound Solid Gold Coin Begins" (npr.org/2019/01/10/684261949): ladder on an
#   elevated train track, bulletproof case, ladder + rope + wheelbarrow, face value C$1 million, ~$4.3–4.5 million gold value,
#   police contend it was melted down and sold in pieces.
# LBMA "Theft of 100 kg Maple Leaf from the Bode Museum in Berlin" (lbma.org.uk/wonders-of-gold/items/...): 100 kg, around 3 a.m.,
#   no trace ever found; three convicted including the security guard.
# Fortune 28.03.2017 (fortune.com/2017/03/28/coin-stolen-big-maple-leaf/): ladder from a neighbouring elevated railway bed,
#   bulletproof glass, wheelbarrow, 20.9 inch diameter, ~$4.5 million.
# Not used (sources disagree): exact floor of the window, exact sentence lengths, coin dropped/damaged.
import json, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
L = []
def A(t, s, **k): L.append(dict(text=t, spec=s, **k))
A("Why you should never steal a coin this big.", dict(shot="hero"))
A("In 2017, a Berlin museum showed a hundred-kilo gold coin.", dict(shot="museum"))
A("At three a.m., thieves climbed in from the train tracks.", dict(shot="ladder"))
A("They smashed the bulletproof case with an axe.", dict(shot="smash"))
A("And rolled it away in a wheelbarrow. Over four million dollars in gold!", dict(shot="barrow", cut=True))
A("Their inside man was a museum guard.", dict(shot="guard"))
A("But flecks of gold on their clothes gave them away.", dict(shot="dust"))
A("Three men were convicted. The coin was never found.", dict(shot="empty"))
A("Police think it was melted down. Would you have melted it?", dict(shot="end", choice=True))
P = dict(title="Short: Big Maple Leaf gold coin heist 2017 (c3 look)",
         _sources=open(__file__).read().split("import json")[0].replace("# ", "").strip(),
         size=[1080, 1920], fps=30, scene="scene.html", voice="en-US-AndrewMultilingualNeural", rate="+16%",
         lead=0.05, gap=0.1, tail=0.4, crf=20, music=dict(style="suspense", bpm=140, gain=0.24, duck_ratio=2),
         sfx_vary=True, sfx_gain=0.5, lines=L)
json.dump(P, open("project.json", "w"), indent=1, ensure_ascii=False)
print(len(L), "lines", sum(len(l["text"].split()) for l in L), "words")
