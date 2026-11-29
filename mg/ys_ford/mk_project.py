# Short "Ford: Fliessband (1. Dez. 1913) + Five-Dollar Day (5. Jan. 1914)" -> project.json
# Stil: 3D-Toon-Welt (gl3d) + 2D-Rundkopf-Figuren (samrig) wie ys_fyre/ys_brinksmat. Veroeffentlichung 01.12.2026 = 113. Jahrestag des Fliessbands.
# Sources (checked 2026-11-29):
# HISTORY.com "Ford's assembly line starts rolling" (This Day in History, Dec 1): "On December 1, 1913, Henry Ford installs the first moving
#   assembly line for the mass production of an entire automobile"; it "reduced the time it took to build a car from more than 12 hours to
#   one hour and 33 minutes". https://www.history.com/this-day-in-history/december-1/fords-assembly-line-starts-rolling
# The Henry Ford (museum) "Ford's Five-Dollar Day": line cut Model T build time "from 12½ hours to a mere 93 minutes"; "crippling labor
#   turnover rate of 370 percent"; announced January 5, 1914; "thousands of applicants"; "riots broke out, and the crowds were turned away
#   with fire hoses in the icy January weather" (within days). https://www.thehenryford.org/explore/blog/fords-five-dollar-day/
# The Henry Ford, artifact 35765 "Crowd of Applicants outside Highland Park Plant after Five Dollar Day Announcement, January 1914":
#   "in order to expand the labor force by 100 men, the company had to hire 963"; previous rate "$2.34 for a nine-hour day", $5 for an
#   eight-hour day. https://www.thehenryford.org/collections/explore/artifact/35765
# UPI Archives, Jan 6, 1914 "10,000 storm Ford factory seeking work": "Ten thousand anxious, determined men" lined up at Highland Park,
#   "the bitter cold"; minimum wage "had been $2.34". https://www.upi.com/Archives/1914/01/06/10000-storm-Ford-factory-seeking-work/8620854632111/
# Note: the $5 included a profit-sharing bonus with conditions (Sociological Department) -> mentioned in the description.
import json, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
L = []
def A(t, s, **k): L.append(dict(text=t, spec=s, **k))
A("Why Henry Ford suddenly paid his workers double.", dict(shot="hero"))
A("On December 1, 1913, Ford started the first moving assembly line for an entire car.", dict(shot="line"))
A("Building a Model T dropped from twelve and a half hours to ninety-three minutes.", dict(shot="clock"))
A("But workers hated the endless, boring work and quit in droves.", dict(shot="quit"))
A("To add a hundred workers, Ford had to hire nine hundred sixty-three!", dict(shot="hire"))
A("So in 1914, he more than doubled the pay, from two dollars and thirty-four cents to five dollars a day!", dict(shot="pay", cut=True))
A("The next morning, ten thousand men lined up in the bitter cold.", dict(shot="queue"))
A("Within days, riots broke out, and the crowds were turned away with fire hoses.", dict(shot="hose"))
A("Would you have stood in that line?", dict(shot="end", choice=True))
P = dict(title="Short: Ford assembly line + Five-Dollar Day (3D+2D style)",
         _sources=open(__file__).read().split("import json")[0].replace("# ", "").strip(),
         size=[1080, 1920], fps=30, scene="scene.html", voice="en-US-AndrewMultilingualNeural", rate="+16%",
         lead=0.05, gap=0.1, tail=0.4, crf=20, music=dict(style="suspense", bpm=140, gain=0.24, duck_ratio=2),
         sfx_vary=True, sfx_gain=0.5, lines=L)
json.dump(P, open("project.json", "w"), indent=1, ensure_ascii=False)
print(len(L), "lines", sum(len(l["text"].split()) for l in L), "words")
