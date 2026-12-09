# YouTube 23 (lang, 16:9): "One Man Stole $136 Million in Diamonds in 60 Seconds (6 Biggest Diamond Heists)"
# c3-Look, Countdown #6 -> #1, Hook = #1 (Cannes 2013) ab Sekunde 0. Echte Personen nur als generische Rundkopf-Figuren.
# Fakten: mg/research_diamonds.md (Stand 08.12.2026). NOT-SAFE-Punkte bewusst weggelassen.
import json, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
SOURCES = "see mg/research_diamonds.md and description.txt"
L = []
def A(t, shot, ui=None, **k):
    spec = dict(shot=shot); spec.update(k)
    if ui: spec["ui"] = ui
    L.append(dict(text=t, spec=spec))
# ---- Hook: Cannes ----
A("One man. One pistol. About sixty seconds. And one hundred and thirty-six million dollars in jewels were gone.", "h_hook", "hook")
A("That's number one on this list. But first, five other diamond heists that sound like movies.", "h_list", "list")
A("Fake police on an airport runway. A thief in a latex mask. A half-eaten sandwich. Robbers in high heels. And an axe in a royal treasure room.", "h_teaser", "teaser")
# ---- #6 Brussels Airport ----
A("Number six. Brussels Airport, February 2013.", "br_title", "n6", cut=True, mood="calm")
A("A passenger plane to Zurich is waiting on the runway. An armored truck is loading it with diamonds.", "br_plane", "plane")
A("Suddenly, two black cars with flashing blue lights drive through a hole in the airport fence.", "br_cars", "fence", mood="tense")
A("Eight masked men jump out. They're dressed like police, and they carry machine guns.", "br_men", "men8")
A("They hold the pilots and guards at gunpoint, and grab one hundred and twenty parcels of diamonds.", "br_grab", "parcels")
A("Not a single shot is fired, and no one is hurt. The whole robbery takes about five minutes.", "br_time", "min5")
A("Later, police find their van, burned out.", "br_van", "van")
A("The loot: diamonds worth around fifty million dollars.", "br_loot", "usd50m")
A("A few months later, thirty-one people were arrested in three countries. But years later, it still looked like an almost perfect crime.", "br_end", "arrest", mood="calm")
# ---- #5 Graff London ----
A("Number five. London, August 2009.", "gr_title", "n5", cut=True, mood="calm")
A("Two men in suits take a taxi to Graff, a luxury jewelry store on New Bond Street.", "gr_taxi", "taxi")
A("But their faces aren't real. A professional makeup artist had changed them with latex and wigs.", "gr_mask", "latex")
A("Reportedly, the artist thought it was for a music video.", "gr_video", "video")
A("Inside, they pull out two handguns, and force a saleswoman to empty the display cases.", "gr_guns", "guns", mood="tense")
A("One necklace alone was worth three and a half million pounds.", "gr_neck", "neck")
A("In total: forty-three pieces of jewelry, worth forty million pounds. The biggest jewelry robbery Britain had ever seen.", "gr_loot", "gbp40m")
A("They take the saleswoman outside as a hostage, fire a shot into the air, and escape through a chain of getaway cars.", "gr_escape", "cars")
A("The gang was caught, and sentenced to up to twenty-three years in prison.", "gr_court", "yrs23", mood="calm")
A("But the jewels were never recovered.", "gr_end", "never")
# ---- #4 Antwerp ----
A("Number four. Antwerp, Belgium, February 2003.", "an_title", "n4", cut=True, mood="calm")
A("Two floors below the Antwerp Diamond Centre lies a vault that seemed impossible to rob.", "an_vault", "vault")
A("It has a combination lock, heat sensors, radar, a magnetic field, and a seismic sensor.", "an_sensors", "sensors")
A("A gang rents an office in the building, posing as diamond traders. And they prepare for years.", "an_office", "office")
A("A hidden camera films the combination. Hairspray blinds the heat sensor. And tape and an aluminum plate beat the magnetic lock.", "an_tricks", "tricks", mood="tense")
A("Over one weekend, they open more than a hundred safe deposit boxes. The loot is estimated at more than one hundred million dollars.", "an_boxes", "usd100m")
A("But on the way out, they dump a bag of trash near a highway. Inside: a half-eaten sandwich.", "an_trash", "sandwich")
A("The DNA on it leads police to the gang's leader, Leonardo Notarbartolo. He gets ten years in prison.", "an_dna", "dna", mood="calm")
A("He later claimed the loot was much smaller. Experts doubt his story.", "an_claim", "claim")
A("The diamonds were never found. To this day, it is called the heist of the century.", "an_end", "never")
# ---- #3 Harry Winston Paris ----
A("Number three. Paris, December 2008.", "hw_title", "n3", cut=True, mood="calm")
A("The same store had already been robbed a year earlier.", "hw_before", "y2007")
A("Late in the afternoon, four people walk into the Harry Winston store on Avenue Montaigne.", "hw_street", "store")
A("At least two of them are dressed as women. With wigs, and high heels.", "hw_heels", "heels")
A("They pull out guns, and threaten about fifteen employees. They even know some of them by name.", "hw_guns", "staff15", mood="tense")
A("In under twenty minutes, they fill their bags with rings, necklaces, and watches.", "hw_bags", "min20")
A("Worth around eighty-five million euros. France's biggest jewel heist at the time.", "hw_loot", "eur85m")
A("Months later, twenty-five people are arrested. One of the helpers was a security guard who worked at the store.", "hw_arrest", "guard", mood="calm")
A("And in 2011, police found part of the jewels in a sewer drain, sealed in cement.", "hw_sewer", "sewer")
A("But many pieces are still missing.", "hw_end", "missing")
# ---- #2 Dresden ----
A("Number two. Dresden, Germany, November 2019.", "dr_title", "n2", cut=True, mood="calm")
A("The Green Vault in Dresden Castle is full of royal jewels from the seventeen hundreds.", "dr_room", "green")
A("Early one morning, a fire breaks out in a power box nearby. And the streetlights go dark.", "dr_fire", "dark", mood="tense")
A("Days before, the thieves had sawed through the bars on a window, and put them back so no one would notice.", "dr_bars", "bars")
A("They climb inside, and smash a display case with an axe.", "dr_axe", "axe")
A("Within minutes, they're gone with twenty-one pieces, covered in more than four thousand diamonds.", "dr_gone", "d4300")
A("Their value: at least one hundred and thirteen million euros.", "dr_loot", "eur113m")
A("Their getaway car is later found burning in an underground garage.", "dr_car", "car")
A("Luckily, the famous Dresden Green diamond was not there. It was on loan in New York.", "dr_green", "ny")
A("In 2023, five men were convicted. Many of the jewels came back, some of them damaged.", "dr_court", "court", mood="calm")
A("But one famous diamond, the forty-nine carat White Stone of Saxony, is still missing.", "dr_end", "white")
# ---- #1 Cannes ----
A("And number one. Cannes, France, July 2013.", "ca_title", "n1", cut=True, mood="calm")
A("The Carlton Hotel on the French Riviera. Hitchcock filmed parts of his jewel thief movie To Catch a Thief here.", "ca_hotel", "hotel")
A("Inside, a diamond exhibition is about to open. Three security guards are on duty.", "ca_show", "guards3")
A("Then a man walks in through a glass door from the terrace. Wearing a cap, a scarf, and gloves.", "ca_door", "door", mood="tense")
A("He has a pistol. He grabs the jewels, and runs out a side door. On foot.", "ca_grab", "grab")
A("The whole thing takes about one minute. A few jewels even fall out of his bag as he runs.", "ca_run", "min1")
A("At first, police estimate the loot at forty million euros. After counting, it's one hundred and three million euros.", "ca_count", "eur103m")
A("That's about one hundred and thirty-six million dollars. Guinness lists it as the greatest jewel robbery ever.", "ca_usd", "usd136m")
A("And it was not the first time. This same hotel had already been robbed in 1994.", "ca_1994", "y1994")
A("The insurer offered a one-million-euro reward. But the thief was never publicly identified.", "ca_end", "reward", mood="calm")
# ---- Outro ----
A("Which heist was the most clever? Tell me in the comments. And subscribe to Roundhead Stories for more true money stories.", "outro", "end")
P = dict(title="YouTube 23: 6 Biggest Diamond Heists", _sources=SOURCES, size=[1920, 1080], fps=30,
         scene="scene.html", voice="en-US-AndrewMultilingualNeural", rate="+4%", lead=0.3, gap=0.42, tail=3.0, crf=21,
         music=dict(style="suspense", bpm=96, gain=0.13, duck_ratio=2), sfx_vary=True, sfx_gain=0.42, lines=L)
json.dump(P, open("project.json", "w"), indent=1, ensure_ascii=False)
print(len(L), "lines", sum(len(l["text"].split()) for l in L), "words")
