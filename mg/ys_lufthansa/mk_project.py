# Short: the Lufthansa heist – JFK Airport, New York, 11 Dec 1978 (c3 look).
# Sources (checked 2026-12-10):
# Wikipedia "Lufthansa heist": Mon 11 Dec 1978, ~3:00-4:30 a.m., Lufthansa cargo Building 261 at JFK; six men in a black Ford Econoline van;
#   $5 million cash + $875,000 jewelry = $5.875 million, largest cash robbery in U.S. history at the time; never recovered;
#   insider Louis Werner owed bookmaker Martin Krugman $20,000 in gambling debts; Werner the only person convicted (1979); Goodfellas (1990).
# HISTORY.com "This Day in History, Dec. 11: Lufthansa heist": ~3 a.m., about half a dozen masked men, night-shift workers handcuffed in the
#   break room, a supervisor forced to open the vault, >$5 million cash + almost $1 million jewelry; by summer 1979 eight men tied to the
#   robbery were dead or missing; only part of the cash recovered.
# Britannica "Lufthansa heist": ~3 a.m., about $5.8 million in cash and jewels, biggest cash theft in the U.S. at the time,
#   almost none of the money recovered, only Louis Werner convicted.
# Not used: exact death count beyond HISTORY's "eight dead or missing", names of victims, murders in detail, Asaro trial.
import json, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
L = []
def A(t, s, **k): L.append(dict(text=t, spec=s, **k))
A("Why you should never rob an airport with the Mob.", dict(shot="hero"))
A("December 1978. At three a.m., a black van stops at JFK Airport.", dict(shot="drive"))
A("Six masked men handcuff the night shift.", dict(shot="tie"))
A("Then they force a supervisor to open the vault.", dict(shot="vault"))
A("Inside: nearly six million dollars in cash and jewels!", dict(shot="cash", cut=True))
A("The biggest cash robbery in America at the time.", dict(shot="record"))
A("The tip came from a worker who owed a bookie twenty thousand dollars.", dict(shot="insider"))
A("Within months, eight men tied to the heist were dead or missing.", dict(shot="missing"))
A("Only one man went to prison. Almost none of the money was found.", dict(shot="never"))
A("So, would you have taken the job?", dict(shot="end", choice=True))
P = dict(title="Short: Lufthansa heist, JFK 1978 (c3 look)",
         _sources=open(__file__).read().split("import json")[0].replace("# ", "").strip(),
         size=[1080, 1920], fps=30, scene="scene.html", voice="en-US-AndrewMultilingualNeural", rate="+16%",
         lead=0.05, gap=0.1, tail=0.4, crf=20, music=dict(style="suspense", bpm=140, gain=0.24, duck_ratio=2),
         sfx_vary=True, sfx_gain=0.5, lines=L)
json.dump(P, open("project.json", "w"), indent=1, ensure_ascii=False)
print(len(L), "lines", sum(len(l["text"].split()) for l in L), "words")
