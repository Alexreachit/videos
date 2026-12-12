# Short: Hatton Garden safe deposit burglary – London, Easter weekend 2015 (c3 look).
# Sources (checked 2026-12-12):
# Wikipedia "Hatton Garden safe deposit burglary": began Thu 2 April 2015 (Easter weekend), Hatton Garden Safe Deposit Ltd, London;
#   entry reportedly via a lift shaft; Hilti DD350 industrial drill through a 50 cm concrete vault wall; alarm triggered 00:21 on 3 April,
#   police did not respond; second night 4/5 April (left 06:10); up to £14 million stolen, £4.3 million recovered;
#   Brian Reader 76 (oldest); sentences 2016: Collins/Jones/Perkins/Lincoln 7 years, Wood 6, Reader 6 y 3 m, Doyle suspended, Harbinson not guilty.
# NPR (14 Jan 2016) "Seven British Men Guilty Of Massive Easter Gem Heist": ages Reader 76, Collins 75, Perkins 67, Jones 60;
#   drilled through thick concrete wall, then hit a metal cabinet they couldn't move; bought other equipment and came back, second attempt worked.
# BuzzFeed News "This Is How The Hatton Garden Jewel Thieves Were Caught": ~150 CCTV cameras, distinctive white Mercedes (black roof) ->
#   congestion-charge database -> Kenny Collins; police bugged the Mercedes and Perkins' car and listened to the gang;
#   first attempt failed (jack/hydraulic ram), new equipment, returned next evening; 73 safe deposit boxes rifled; ~£14 million.
# Not used: alarm detail, "Basil", exact recovered amount on screen (only "millions never found").
import json, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
L = []
def A(t, s, **k): L.append(dict(text=t, spec=s, **k))
A("Why you should never underestimate a grandpa.", dict(shot="hero"))
A("Easter weekend, 2015. London's jewelry district, Hatton Garden.", dict(shot="street"))
A("A gang climbs down an elevator shaft to a vault.", dict(shot="shaft"))
A("With a giant drill, they bore through half a meter of concrete.", dict(shot="drill"))
A("But behind the wall stands a steel cabinet. They're stuck!", dict(shot="cabinet"))
A("So they buy new tools, and come back the next night.", dict(shot="night2"))
A("They raid seventy-three boxes. Up to fourteen million pounds in jewels, gold and cash!", dict(shot="loot", cut=True))
A("The gang were pensioners. The oldest was seventy-six!", dict(shot="grandpas"))
A("Their mistake: a white Mercedes on camera. Police bugged it, and heard them brag.", dict(shot="car"))
A("Most went to prison. But millions were never found.", dict(shot="never"))
A("So, would you have caught them?", dict(shot="end", choice=True))
P = dict(title="Short: Hatton Garden heist 2015 (c3 look)",
         _sources=open(__file__).read().split("import json")[0].replace("# ", "").strip(),
         size=[1080, 1920], fps=30, scene="scene.html", voice="en-US-AndrewMultilingualNeural", rate="+16%",
         lead=0.05, gap=0.1, tail=0.4, crf=20, music=dict(style="suspense", bpm=140, gain=0.24, duck_ratio=2),
         sfx_vary=True, sfx_gain=0.5, lines=L)
json.dump(P, open("project.json", "w"), indent=1, ensure_ascii=False)
print(len(L), "lines", sum(len(l["text"].split()) for l in L), "words")
