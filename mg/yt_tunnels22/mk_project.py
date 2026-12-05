# YouTube 22 (lang, 16:9): "Thieves Dug a Tunnel Into a Bank and Took 3.5 Tons of Cash (6 Tunnel Heists)"
# c3-Look, Countdown #6 -> #1, Hook = #1 (Fortaleza 2005) ab Sekunde 0. Echte Personen nur als generische Rundkopf-Figuren.
import json, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
SOURCES = """Sources (checked 2026-12-05):
- Fortaleza 2005: InfoMoney (infomoney.com.br/?p=2974834): break-in night of Sat 6 Aug 2005, discovered Mon 8 Aug, rented house posing as a synthetic-grass company,
  tunnel ~80 m dug by hand over more than 3 months with wood shoring, lights, ventilation, air conditioning, ~R$165M in R$50 notes (~3.5 tonnes), ~R$60M recovered,
  133 charged / 119 convicted. AP via NBC News (nbcnews.com/id/wbna8885754): ~10 men, ~3 months, ~US$70M, car transporter stopped in Minas Gerais with cash hidden in
  seats/bodywork/spare tyres of pickups. MercoPress 06.10.2017 (US$70M).
- Acassuso 2006: La Nacion (lanacion.com.ar/seguridad/a-14-anos-del-robo-del-siglo-nid2323410), Buenos Aires Herald ("Toy guns, a tunnel and a poetic message"):
  Fri 13 Jan 2006, 23 hostages, replica/toy guns, asked police for food and drinks, police entered ~7 pm and the gang was gone, tunnel from the vault to a storm drain,
  dammed to raise the water, rubber boats, ~145 boxes, ~US$19M, note "En un barrio de ricachones, sin armas ni rencores, es solo plata y no amores",
  reportedly a member's wife informed. Canal26 (note wording).
- Nice 1976: TheJournal.ie/AFP 2018, Larousse 1977 yearbook, Wikipedia "Albert Spaggiari" (NYT/Le Monde): vault entered 16-20 July 1976 (Bastille Day weekend),
  ~8 m tunnel from the sewers dug over ~2 months, rubber rafts, vault door welded shut from inside, ~30 gas tanks, nearly 200 boxes, ~46M francs,
  "sans armes, ni haine, ni violence", Spaggiari arrested Oct 1976 (worked as a photographer), escaped 10 March 1977 by jumping from the investigating judge's
  window onto a parked car roof and fleeing on a motorcycle, never recaptured, loot never found.
- Berlin-Steglitz 2013: Tagesspiegel (tagesspiegel.de/berlin/mit-verstand-6336895.html), t-online (Aktenzeichen XY), AP via Claims Journal 23.01.2013:
  4 parking spaces rented with a fake Dutch ID, hidden workshop, ~45 m tunnel, 1.60 m high, ~1,000 wooden supports, dug by hand for about a year,
  weekend 12-13 Jan 2013, ~300 boxes, fire set to destroy evidence, smoke Monday 14 Jan morning, ~EUR 10M estimate, never solved, time-barred Jan 2023.
- Baker Street 1971: History UK (history.co.uk/articles/the-baker-street-robbery), Camden New Journal, Wikipedia "Baker Street robbery" (Guardian/Times):
  leather-goods shop "Le Sac" two doors from Lloyds Bank, ~40 ft tunnel under the restaurant in between, dug over several weekends, weekend of 11-12 Sept 1971,
  thermic lance and 100-ton jack failed, explosives worked, rooftop lookout with walkie-talkies, radio amateur Robert Rowlands heard them, local police told him
  to record it, ~2 am he played the tapes to Scotland Yard, police checked banks and looked at the Lloyds vault door (undisturbed), 268 boxes,
  estimated GBP 1.5M or more, four men arrested about a month later, only ~GBP 200k recovered.
- Sao Paulo 2017: Bloomberg 03.10.2017 ("Brazil's biggest-ever bank heist foiled at the eleventh hour"), RTE/AFP 04.10.2017, MercoPress 06.10.2017:
  rented house a few blocks from a Banco do Brasil branch, ~4 months of digging, 500-600 m tunnel with supports, fans, lights, electricity and rails,
  target ~R$1 billion (~US$317M), police watched for 3 months, 16 arrested hours before reaching the vault, ~US$1.27M spent,
  police chief: "It would have been the world's biggest heist." """
L = []
def A(t, shot, ui=None, **k):
    spec = dict(shot=shot); spec.update(k)
    if ui: spec["ui"] = ui
    L.append(dict(text=t, spec=spec))
# ---- Hook: Fortaleza ----
A("These thieves dug a tunnel under a city street, straight into a central bank. And they carried out three and a half tons of cash.", "h_hook", "hook")
A("That's number one on this list. But first, five other gangs who tried to reach a bank vault from below.", "h_list", "list")
A("A radio amateur. A parking garage. A record-breaking tunnel. A path through the sewers. And a poem for the police.", "h_teaser", "teaser")
# ---- #6 Baker Street ----
A("Number six. London, September 1971.", "bs_title", "n6", cut=True, mood="calm")
A("A gang takes over a leather goods shop on Baker Street. Just two doors away is a branch of Lloyds Bank.", "bs_street", "shop")
A("Over several weekends, they dig a tunnel about forty feet long, right under the restaurant in between.", "bs_cut", "ft40")
A("Then they try to break through the vault floor. A thermal lance fails. A giant jack fails. In the end, they use explosives.", "bs_blast", "blast", mood="tense")
A("Up on a roof nearby, a lookout talks to them by walkie-talkie.", "bs_roof", "roof")
A("But a few streets away, a radio amateur named Robert Rowlands is scanning the airwaves. And he hears everything.", "bs_radio", "radio")
A("He calls the police. At first, they tell him to just record it.", "bs_record", "record")
A("In the middle of the night, he plays his tapes to Scotland Yard. Police start checking every bank in the area.", "bs_yard", "yard")
A("They even look at the Lloyds vault door. It seems untouched, so they leave. The gang is right behind it.", "bs_door", "door")
A("The thieves empty two hundred and sixty-eight safe deposit boxes. Worth an estimated one and a half million pounds, or more.", "bs_boxes", "boxes268")
A("About a month later, four men are arrested. But most of the loot was never recovered.", "bs_end", "arrest", mood="calm")
# ---- #5 Berlin ----
A("Number five. Berlin, Germany, January 2013.", "be_title", "n5", cut=True, mood="calm")
A("Someone rents four parking spaces in a garage right next to a bank. Using a fake Dutch passport.", "be_garage", "garage")
A("Behind a fake wall, they build a hidden workshop. And they start digging.", "be_wall", "wall")
A("For about a year, they dig by hand. A tunnel around forty-five meters long, and one point six meters high.", "be_cut", "m45")
A("They hold it up with about a thousand wooden supports.", "be_beams", "beams1000")
A("One weekend in January, they break into the vault, and open about three hundred safe deposit boxes.", "be_vault", "boxes300", mood="tense")
A("On Monday morning, smoke pours out of the bank. The thieves had set a fire to destroy their traces.", "be_fire", "fire")
A("The estimated loot: around ten million euros.", "be_loot", "eur10m")
A("The case was never solved. In 2023, it officially expired.", "be_end", "expired", mood="calm")
# ---- #4 Sao Paulo ----
A("Number four. Sao Paulo, Brazil, October 2017.", "sp_title", "n4", cut=True, mood="calm")
A("A gang rents a house, just a few blocks from a Banco do Brasil branch.", "sp_house", "house")
A("For four months, they dig. Their tunnel gets lights, fans, electricity, and even rails to haul out the cash.", "sp_rails", "rails")
A("In the end, it's more than five hundred meters long. That's about five football fields.", "sp_cut", "m500")
A("Their target: around one billion reais. More than three hundred million dollars.", "sp_target", "brl1b", mood="tense")
A("But the police had been watching them for three months.", "sp_watch", "watch")
A("Hours before they would have reached the vault, sixteen men are arrested.", "sp_arrest", "arrest16")
A("The police chief said it would have been the world's biggest heist.", "sp_quote", "quote")
A("They had spent more than a million dollars on that tunnel. And got nothing.", "sp_end", "nothing", mood="calm")
# ---- #3 Nice ----
A("Number three. Nice, France, July 1976.", "ni_title", "n3", cut=True, mood="calm")
A("Deep under the city's Societe Generale bank runs the sewer system.", "ni_sewer", "sewer")
A("For about two months, a gang moves through the sewers on rubber rafts, and digs an eight-meter tunnel up to the vault.", "ni_cut", "m8")
A("Over the Bastille Day weekend, they climb inside, and weld the vault door shut from the inside.", "ni_weld", "weld", mood="tense")
A("For four days, they open nearly two hundred boxes, burning through about thirty tanks of gas.", "ni_boxes", "boxes200")
A("Their haul: around forty-six million francs.", "ni_loot", "frf46m")
A("On the wall, they leave a message. Without weapons, without hate, and without violence.", "ni_note", "note")
A("Months later, police arrest a photographer named Albert Spaggiari. He claims he planned it all.", "ni_arrest", "spaggiari")
A("But during questioning, he jumps out of the judge's window, lands on a parked car, and escapes on a waiting motorcycle.", "ni_jump", "jump")
A("He was never caught again. And the money was never found.", "ni_end", "never", mood="calm")
# ---- #2 Acassuso ----
A("Number two. Buenos Aires, Argentina, January 2006.", "ac_title", "n2", cut=True, mood="calm")
A("A gang walks into a bank in the wealthy suburb of Acassuso, and takes twenty-three hostages.", "ac_bank", "hostages23", mood="tense")
A("Police surround the building. The robbers keep them talking for hours, and even ask for food.", "ac_police", "police")
A("When the police finally go in, the robbers are gone.", "ac_gone", "gone")
A("In the vault, there's a hole in the floor. It leads into a tunnel, and down to a storm drain.", "ac_hole", "hole")
A("The gang had dammed the drain to raise the water, and escaped with the loot on rubber boats.", "ac_boat", "boat")
A("And their guns? They turned out to be toys.", "ac_toys", "toys")
A("About a hundred and forty-five boxes were emptied. Around nineteen million dollars.", "ac_loot", "usd19m")
A("They even left a note. In a rich neighborhood, without weapons or grudges, it's just money, not love.", "ac_note", "poem")
A("In the end, the gang was caught. Reportedly, because one robber's wife turned them in.", "ac_end", "caught", mood="calm")
# ---- #1 Fortaleza ----
A("And number one. Fortaleza, Brazil, August 2005.", "fo_title", "n1", cut=True, mood="calm")
A("A new business opens in a rented house. A company that sells artificial grass.", "fo_house", "grass")
A("But the grass is just a cover. Underneath, about ten men are digging.", "fo_dig", "men10")
A("For three months, they dig by hand. A tunnel about eighty meters long, under the street, toward the Central Bank.", "fo_cut", "m80")
A("It has wooden walls, lights, and even air conditioning.", "fo_ac", "ac")
A("On a Saturday night in August, they break through into the vault.", "fo_break", "break", mood="tense")
A("They carry out about three and a half tons of fifty-real notes. Around one hundred and sixty-five million reais.", "fo_cash", "brl165m")
A("That was about seventy million dollars at the time.", "fo_usd", "usd70m")
A("And nobody notices until Monday morning.", "fo_monday", "monday")
A("Later, police stop a car transporter. Cash is hidden in the seats and spare tires of brand-new pickups.", "fo_truck", "truck")
A("More than a hundred people were convicted. But only about a third of the money was ever recovered.", "fo_end", "third", mood="calm")
# ---- Outro ----
A("Which of these tunnels would you have dug? Tell me in the comments. And subscribe to Roundhead Stories for more true money stories.", "outro", "end")
P = dict(title="YouTube 22: 6 Bank Tunnel Heists", _sources=SOURCES, size=[1920, 1080], fps=30,
         scene="scene.html", voice="en-US-AndrewMultilingualNeural", rate="+4%", lead=0.3, gap=0.42, tail=3.0, crf=21,
         music=dict(style="suspense", bpm=96, gain=0.13, duck_ratio=2), sfx_vary=True, sfx_gain=0.42, lines=L)
json.dump(P, open("project.json", "w"), indent=1, ensure_ascii=False)
print(len(L), "lines", sum(len(l["text"].split()) for l in L), "words")
