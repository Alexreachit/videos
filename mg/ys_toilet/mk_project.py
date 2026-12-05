# Short "America" – the 18-carat gold toilet stolen from Blenheim Palace (14 Sept 2019). c3 look.
# Sources (checked 2026-12-05):
# CPS "Two men jailed for gold toilet burglary at Blenheim Palace" (cps.gov.uk/node/26621, 13.06.2025): 18-carat gold toilet,
#   "audacious five-minute raid" in 2019, sledgehammer with DNA, stolen car, James Sheen 4 years, Michael Jones 27 months,
#   Fred Doe suspended sentence (May 2025).
# AP via KSL (ksl.com/article/51329740, 13.06.2025): September 2019, five burglars drove two stolen vehicles through the wooden gates,
#   smashed a window, sledgehammers + crowbar wrenched the toilet out, "no more than 5 1/2 minutes"; insured for more than $6 million,
#   gold worth $3.5 million; believed chopped up and sold; neither toilet nor gold ever recovered.
# ITV Meridian 19.05.2025 (itv.com/news/meridian/2025-05-19/...): 14 September 2019, early hours, hours after a launch party,
#   about five minutes, insured for $6 million (£4.75m), ~98 kg, believed split up or melted down and sold, none recovered.
# AP via AOL/GMA 19.11.2025 ("Fully functional 18-karat gold toilet sells for $12M at Sotheby's auction"): Cattelan's identical
#   second toilet sold for $12.1 million (Nov. 2025, New York), 223 lb of 18-karat gold, starting bid = gold value ~$10 million.
# Not used: exact time of night, flooding, buyer identity, number of visitors who used it.
import json, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
L = []
def A(t, s, **k): L.append(dict(text=t, spec=s, **k))
A("Why you should never put a gold toilet in a palace.", dict(shot="hero"))
A("In 2019, Blenheim Palace showed off a toilet made of solid gold.", dict(shot="palace"))
A("Hours after the launch party, two stolen cars crashed through the gates.", dict(shot="gates"))
A("Thieves smashed a window and ripped it out with sledgehammers.", dict(shot="smash"))
A("Five minutes later, a six-million-dollar toilet was gone!", dict(shot="escape", cut=True))
A("Police think the gold was chopped up and sold.", dict(shot="chop"))
A("Two men went to prison. The toilet was never found.", dict(shot="empty"))
A("And its twin sold at auction last year for twelve million dollars!", dict(shot="auction"))
A("So, would you sit on it?", dict(shot="end", choice=True))
P = dict(title="Short: Blenheim Palace gold toilet heist 2019 (c3 look)",
         _sources=open(__file__).read().split("import json")[0].replace("# ", "").strip(),
         size=[1080, 1920], fps=30, scene="scene.html", voice="en-US-AndrewMultilingualNeural", rate="+16%",
         lead=0.05, gap=0.1, tail=0.4, crf=20, music=dict(style="suspense", bpm=140, gain=0.24, duck_ratio=2),
         sfx_vary=True, sfx_gain=0.5, lines=L)
json.dump(P, open("project.json", "w"), indent=1, ensure_ascii=False)
print(len(L), "lines", sum(len(l["text"].split()) for l in L), "words")
