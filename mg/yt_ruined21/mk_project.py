# YouTube 21 (lang, 16:9): "6 Priceless Things Ruined in Seconds (One Cost $139 Million)"
# Erstes Langvideo im c3-Look (mg/lib/c3). Countdown #6 -> #1, Hook = #1 (Picasso + Ellbogen) ab Sekunde 0.
# Echte Personen nur als generische Rundkopf-Figuren (keine Portraets), echte Kunstwerke nur stilisiert.
import json, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
SOURCES = """Sources (checked 2026-12-01):
- Picasso "Le Reve" / Steve Wynn: AP via Insurance Journal 13 Nov 2006 (Wynn's Las Vegas office, guests incl. Nora Ephron, agreed to sell to Steven Cohen for $139M
  36 hours before, elbow, "the world's clumsiest and goofiest thing to do", repair $85,000, painted 1932, Wynn paid $48.4M in 1997); NPR 18 Oct 2006 (hole, $139M);
  NPR 26 Mar 2013 (Cohen bought it for $155M).
- NOAA-N Prime: NASA Mishap Board report via Spaceflight Now (Sat 6 Sep 2003, Lockheed Martin Sunnyvale, TOC adapter plate not secured with the required 24 bolts,
  fell during rotation at 13 deg tilt); Space.com (fell nearly a meter onto concrete, 24 missing bolts, repair $135M per NASA, Lockheed gave up its profit,
  satellite valued $233M, "the last satellite in NOAA's Polar-orbiting Operational Environmental Satellite program",
  report blamed "complacent attitudes toward routine spacecraft handling"); NOAA news 6 Feb 2009 (launched as NOAA-19).
- James Howells: Wikipedia "Bitcoin buried in Newport landfill" (mined from Feb 2009, 8,000 BTC private key on a hard drive, disposed June-Aug 2013,
  Docksway landfill Newport, council refused access, High Court 9 Jan 2025 claim had "no realistic prospect", appeal dismissed March 2025, ~$750M in early 2025);
  Tom's Hardware 11 Jan 2025.
- Fitzwilliam Museum vases: Fitzwilliam Museum "Kangxi vases conservation" (Wed 25 Jan 2006, visitor fell down the staircase onto the windowsill, three Kangxi-period
  (1662-1722) Qing vases, 24 trays of fragments + thousands of smaller ones, ~7 months of restoration, back on display 9 Nov 2007 in a specially designed case);
  History News Network 2007.
- Taipei painting: NPR 25 Aug 2015 (12-year-old boy tripped and punched a fist-sized hole in Paolo Porpora's "Flowers", ~350 years old, valued $1.5M, 55 paintings,
  painting insured, family will not be asked to pay, boy "should not be blamed").
- Hecht Museum jar: Times of Israel (Fri 23 Aug 2024, Bronze Age jar 2200-1500 BCE, ~3,500 years old, shown without glass on purpose, 4-year-old boy pulled it,
  father: staff checked the cameras, saw it was not vandalism, invited the family back; back on display 11 Sep 2024, still no barrier; likely held wine or oil,
  one of the only containers of its size and period still complete); NPR 3 Sep 2024. Fitzwilliam vases given 1948, installed on the windowsill soon after.
  Howells offered the council 25% (Jan 2021). Le Reve = portrait of Marie-Therese Walter (NPR 2013); guests screenwriter Nora Ephron, broadcaster Barbara Walters (AP)."""
L = []
def A(t, shot, ui=None, **k):
    spec = dict(shot=shot); spec.update(k)
    if ui: spec["ui"] = ui
    L.append(dict(text=t, spec=spec))
# ---- Hook: Picasso + Ellbogen (stumm verstaendlich: "$139 MILLION" + "ONE ELBOW") ----
A("This painting had just been sold for one hundred and thirty-nine million dollars. Then its owner put his elbow right through it.", "h_elbow", "hook")
A("That's number one on this list. But first, five other priceless things that were ruined in seconds, completely by accident.", "h_list", "list")
A("A curious little boy. A fall down the stairs. A trip at an art show. Twenty-four missing bolts. And one very unlucky trash bag.", "h_teaser", "teaser")
# ---- #6 Hecht jar ----
A("Number six. Haifa, Israel, August 2024.", "j_title", "n6", cut=True, mood="calm")
A("A family is visiting the Hecht Museum. Near the entrance stands a clay jar, about three and a half thousand years old.", "j_jar", "y3500")
A("It was probably used for wine or oil. And it was one of the only jars of its size from that time still in one piece.", "j_rare", "rare")
A("And there's no glass around it. The museum wants visitors to see history up close.", "j_noglass", "noglass")
A("A four-year-old boy gets curious, and gives the jar a little pull.", "j_pull", "pull")
A("It tips over, and smashes into pieces on the floor.", "j_smash", "smash")
A("The museum could have been furious. But according to the boy's father, staff checked the cameras, saw it wasn't vandalism, and invited the family to come back.", "j_invite", "invite")
A("Experts glued the jar back together. Less than three weeks later, it was on display again. Cracks and all. And still without glass.", "j_back", "back", mood="bright")
# ---- #5 Fitzwilliam ----
A("Number five. Cambridge, England, January 2006.", "v_title", "n5", cut=True, mood="calm")
A("At the Fitzwilliam Museum, three Chinese vases stand on a windowsill next to the main staircase. They're more than three hundred years old.", "v_vases", "y300")
A("They had stood there for decades, ever since the museum received them in 1948.", "v_decades", "y1948")
A("A visitor comes down the stairs. And then, he falls.", "v_fall", "fall")
A("He tumbles down the steps, and crashes right into the windowsill.", "v_crash", "crash")
A("One vase after another hits the floor. All three of them.", "v_smash", "smash3")
A("The pieces filled twenty-four trays, plus thousands of tiny fragments.", "v_trays", "trays24")
A("A conservator spent about seven months putting them back together, piece by piece.", "v_glue", "months7")
A("Today, they're back on display. But not on the windowsill. They now stand in a specially designed case.", "v_case", "case", mood="bright")
# ---- #4 Taipei ----
A("Number four. Taipei, Taiwan, August 2015.", "p_title", "n4", cut=True, mood="calm")
A("An exhibition with fifty-five old paintings. One of them is called 'Flowers', by the Italian painter Paolo Porpora.", "p_hall", "flowers")
A("It's about three hundred and fifty years old, and valued at one point five million dollars.", "p_value", "usd15m")
A("A twelve-year-old boy is standing right in front of it. Then he trips.", "p_trip", "trip")
A("To catch himself, he puts out his hand, and punches a fist-sized hole right through the canvas.", "p_hole", "hole")
A("The whole moment was caught on video. And his face says it all.", "p_face", "face")
A("But the organizers said he should not be blamed. The painting was insured, and his family didn't have to pay a cent.", "p_ok", "insured", mood="bright")
# ---- #3 Satellite ----
A("Number three. Sunnyvale, California, September 2003.", "s_title", "n3", cut=True, mood="tense")
A("In a clean room, engineers are working on a brand-new weather satellite, worth over two hundred million dollars.", "s_lab", "usd233m")
A("It was the last satellite in a whole series of American polar weather satellites.", "s_series", "series")
A("It stands upright on a special cart, and today, the crew wants to tilt it on its side.", "s_cart", "cart")
A("What they don't know: another team had taken out the twenty-four bolts that hold the satellite to the cart. And nobody checked.", "s_bolts", "bolts24")
A("Investigators later blamed complacency. Moving satellites around had simply become routine.", "s_report", "report")
A("The cart starts to turn. And the satellite slides off, and falls almost a meter onto the concrete floor.", "s_fall", "fall")
A("The estimated repair bill: one hundred and thirty-five million dollars.", "s_bill", "usd135m")
A("The manufacturer, Lockheed Martin, gave up its profit on the satellite to help pay for it.", "s_profit", "profit")
A("It was rebuilt, and finally launched into space in 2009. More than five years after the fall.", "s_launch", "y2009", mood="bright")
# ---- #2 Howells ----
A("Number two. Newport, Wales, 2013.", "b_title", "n2", cut=True, mood="tense")
A("James Howells is clearing out his home. In a drawer, there's an old hard drive from a laptop.", "b_drawer", "drive")
A("On it: the key to eight thousand bitcoins. He had mined them back in 2009, when they were worth almost nothing.", "b_coins", "btc8000")
A("The drive goes into a trash bag. And according to reports, his partner at the time took the bag to the local landfill.", "b_bag", "bag")
A("A few months later, the price of bitcoin explodes. And he realizes what he's thrown away.", "b_realize", "realize")
A("For years, he begged the city council to let him dig. They always said no.", "b_council", "no")
A("He even offered the council a quarter of the money, if they let him search. Still no.", "b_offer", "offer")
A("He even took them to court. In January 2025, a judge threw out his case.", "b_court", "court")
A("In early 2025, those coins were worth around seven hundred and fifty million dollars. And the hard drive is still out there, somewhere under the trash.", "b_value", "usd750m")
# ---- #1 Le Reve ----
A("And number one. Las Vegas, 2006.", "r_title", "n1", cut=True, mood="calm")
A("Casino billionaire Steve Wynn owns 'Le Reve', a famous painting by Pablo Picasso from 1932.", "r_office", "picasso")
A("It's a portrait of Marie-Therese Walter, Picasso's mistress at the time.", "r_portrait", "portrait")
A("He had bought it in 1997, for forty-eight million dollars.", "r_bought", "usd48m")
A("Now he has agreed to sell it to investor Steven Cohen, for one hundred and thirty-nine million.", "r_sale", "usd139m")
A("A day and a half later, he's proudly showing it to friends in his office.", "r_friends", "friends")
A("Among the guests: screenwriter Nora Ephron, and TV journalist Barbara Walters.", "r_guests", "guests")
A("He talks with his hands. He steps back. And his elbow goes right through the canvas.", "r_elbow", "elbow", mood="tense")
A("In his own words, it was the world's clumsiest and goofiest thing to do.", "r_quote", "quote")
A("The sale was off. Fixing the hole cost about eighty-five thousand dollars.", "r_fix", "usd85k")
A("But here's the twist. Seven years later, Cohen bought the repaired painting anyway. For one hundred and fifty-five million dollars.", "r_twist", "usd155m", mood="bright")
A("So the painting with the elbow hole ended up selling for even more.", "r_more", "more")
# ---- Outro ----
A("Which of these accidents would have hurt you the most? Tell me in the comments. And subscribe to Roundhead Stories for more true money stories.", "outro", "end")
P = dict(title="YouTube 21: 6 Priceless Things Ruined in Seconds", _sources=SOURCES, size=[1920, 1080], fps=30,
         scene="scene.html", voice="en-US-AndrewMultilingualNeural", rate="+4%", lead=0.3, gap=0.42, tail=3.0, crf=21,
         music=dict(style="suspense", bpm=96, gain=0.13, duck_ratio=2), sfx_vary=True, sfx_gain=0.42, lines=L)
json.dump(P, open("project.json", "w"), indent=1, ensure_ascii=False)
print(len(L), "lines", sum(len(l["text"].split()) for l in L), "words")
