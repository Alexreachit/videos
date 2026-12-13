# YouTube 24 (lang, 16:9): "They Came for £1 Million… and Found 3 Tonnes of Gold (6 Biggest Gold Heists)"
# c3-Look, Countdown #6 -> #1, Hook = #1 (Brink's-Mat 1983) ab Sekunde 0. Echte Personen nur als generische Rundkopf-Figuren.
# Fakten: mg/research_gold.md (Stand 12.12.2026). NOT-SAFE-Punkte bewusst weggelassen.
import json, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
SOURCES = "see mg/research_gold.md and description.txt"
L = []
def A(t, shot, ui=None, **k):
    spec = dict(shot=shot); spec.update(k)
    if ui: spec["ui"] = ui
    L.append(dict(text=t, spec=spec))
# ---- Hook: Brink's-Mat ----
A("Six masked men broke into a warehouse near Heathrow Airport, expecting about one million pounds in cash.", "h_hook", "hook")
A("Instead, they found three tonnes of gold. And most of it has never been found.", "h_gold", "hook2")
A("That's number one on this list. But first, five other gold heists that sound like movies.", "h_list", "list")
A("Gold swapped for lead on a moving train. A golden toilet. A giant coin in a wheelbarrow. A heist done with one piece of paper. And fake police at an airport.", "h_teaser", "teaser")
# ---- #6 Great Gold Robbery 1855 ----
A("Number six. England, May 1855.", "gt_title", "n6", cut=True, mood="calm")
A("A train from London is carrying gold to Paris. The gold travels in iron safes, each with two locks.", "gt_safe", "safe")
A("And the keys are split between different people along the route.", "gt_keys", "keys")
A("But a sacked railway worker, William Pierce, teams up with a professional criminal, Edward Agar, and two railway insiders.", "gt_gang", "gang")
A("Over many weeks, they secretly make copies of both keys.", "gt_copy", "copy", mood="tense")
A("On the night, Agar slips into the guard's van just as the train pulls out. The guard is in on it.", "gt_night", "night")
A("On the moving train, he opens the safes, takes out the gold, and puts in the same weight of lead shot.", "gt_swap", "swap")
A("Then he locks the safes again. More than a hundred kilograms of gold, gone.", "gt_lock", "kg100")
A("At Boulogne, one box weighs less than it should. In Paris, the boxes are opened. They're full of lead.", "gt_found", "lead")
A("For more than a year, nobody knows who did it. Until Agar goes to prison, for a different crime.", "gt_year", "prison", mood="calm")
A("Pierce keeps the money that was meant for Agar's partner. So she goes to the prison governor, and Agar tells everything.", "gt_tell", "tell")
A("The planner, Pierce, got just two years. And there is no record the gold was ever recovered.", "gt_end", "yrs2")
# ---- #5 Blenheim golden toilet ----
A("Number five. Blenheim Palace, England, September 2019.", "tl_title", "n5", cut=True, mood="calm")
A("In the palace where Winston Churchill was born, there's a new artwork: a fully working toilet, made of solid eighteen-carat gold.", "tl_room", "art")
A("Visitors can book a time slot to actually use it. It weighs about one hundred kilograms.", "tl_use", "kg")
A("Just two days after it goes on display, shortly before five in the morning, two stolen vehicles smash through the palace gates.", "tl_gate", "gate", mood="tense")
A("The thieves break a window, and rip the toilet out of the floor. Because it's plumbed in, the palace floods.", "tl_rip", "rip")
A("They're gone in under five minutes. The toilet was insured for four point eight million pounds.", "tl_time", "min5")
A("Police caught the gang with CCTV, phone data, and DNA on a sledgehammer they left behind.", "tl_caught", "dna", mood="calm")
A("Two men went to prison. But the toilet has never been seen again. The court heard it was broken up within days.", "tl_end", "never")
# ---- #4 Big Maple Leaf, Berlin ----
A("Number four. Berlin, March 2017.", "cn_title", "n4", cut=True, mood="calm")
A("The Bode Museum displays one of the biggest gold coins ever made. One hundred kilograms of pure gold, with a face value of one million Canadian dollars.", "cn_coin", "coin")
A("At around three in the morning, three men walk along the elevated railway tracks behind the museum.", "cn_tracks", "tracks", mood="tense")
A("They climb a ladder to a window, and smash the bulletproof case with an axe.", "cn_axe", "axe")
A("They roll the coin through the halls, lower it out of the window, and push it along the tracks in a wheelbarrow.", "cn_roll", "roll")
A("Then they drop it into a park below, and drive away.", "cn_park", "park")
A("Their inside man had just started working at the museum, as a security guard.", "cn_inside", "guard", mood="calm")
A("Police found gold dust on their clothes, and three men were convicted.", "cn_caught", "dust")
A("But the coin, worth more than four million dollars, was never found. It was most likely cut up and melted.", "cn_end", "never")
# ---- #3 Toronto Pearson ----
A("Number three. Toronto, Canada, April 2023.", "pe_title", "n3", cut=True, mood="calm")
A("A plane from Zurich lands at Toronto Pearson Airport. On board: about four hundred kilograms of pure gold.", "pe_plane", "plane")
A("The container is taken to an airline cargo building.", "pe_store", "store")
A("That evening, a truck pulls up. And the driver hands over one piece of paper.", "pe_truck", "truck", mood="tense")
A("It's a fake air waybill. A copy of a real one... from a seafood shipment the day before.", "pe_paper", "paper")
A("Staff load the gold onto his truck with a forklift. And he simply drives away.", "pe_load", "load")
A("More than twenty million Canadian dollars in gold. Police called it the largest gold theft in Canadian history.", "pe_value", "cad20m")
A("A year later, police charged nine people, including former airline employees.", "pe_caught", "nine", mood="calm")
A("But almost none of the gold was recovered. Investigators believe it was melted down.", "pe_end", "melted")
# ---- #2 Sao Paulo Guarulhos ----
A("Number two. São Paulo, Brazil, July 2019.", "gu_title", "n2", cut=True, mood="calm")
A("In broad daylight, vehicles disguised as Federal Police cars drive into the cargo terminal of São Paulo's main airport.", "gu_cars", "cars", mood="tense")
A("The men inside wear police outfits. Not a single shot is fired.", "gu_men", "men")
A("They make airport workers load the gold into their pickup truck.", "gu_load", "load")
A("More than seven hundred kilograms of gold, worth around thirty million dollars. Gone in just a few minutes.", "gu_loot", "kg700")
A("The day before, the gang had taken a cargo supervisor's family hostage, to find out when the gold would arrive.", "gu_hostage", "hostage")
A("Within days, police arrested airport employees. One of them first said he had been a hostage, and then confessed he was part of the gang.", "gu_twist", "twist", mood="calm")
A("As far as anyone knows, the gold was never recovered.", "gu_end", "never")
# ---- #1 Brink's-Mat ----
A("And number one. London, November 1983.", "bm_title", "n1", cut=True, mood="calm")
A("At about six forty in the morning, six masked men enter the Brink's-Mat warehouse near Heathrow. A security guard on the inside lets them in.", "bm_enter", "enter", mood="tense")
A("They tie up the guards, pour petrol over them, and threaten them with a match, until they give up the vault codes.", "bm_petrol", "petrol")
A("They expected about one million pounds in cash. Instead, the vault holds almost seven thousand bars of gold.", "bm_gold", "bars")
A("Three tonnes of gold, plus diamonds. Worth twenty-six million pounds back then. About two hundred and ninety million today.", "bm_value", "gbp26m")
A("But the inside man was quickly discovered. And within about ten days, two of the robbers were arrested.", "bm_caught", "caught", mood="calm")
A("They got twenty-five years each.", "bm_court", "yrs25")
A("The gold, though, was melted down and mixed with copper, so no one could trace it. Then much of it was sold back into the legal gold market.", "bm_melt", "melt")
A("Some of the money was won back in court. But most of the gold has never been found.", "bm_end", "never")
# ---- Outro ----
A("Which heist was the most clever? Tell me in the comments. And subscribe to Roundhead Stories for more true money stories.", "outro", "end")
P = dict(title="YouTube 24: 6 Biggest Gold Heists", _sources=SOURCES, size=[1920, 1080], fps=30,
         scene="scene.html", voice="en-US-AndrewMultilingualNeural", rate="+4%", lead=0.3, gap=0.42, tail=3.0, crf=21,
         music=dict(style="suspense", bpm=96, gain=0.13, duck_ratio=2), sfx_vary=True, sfx_gain=0.42, lines=L)
json.dump(P, open("project.json", "w"), indent=1, ensure_ascii=False)
print(len(L), "lines", sum(len(l["text"].split()) for l in L), "words")
