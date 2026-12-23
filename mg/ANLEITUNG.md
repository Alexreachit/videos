# Motion-Graphics-Engine: Anleitung fuer Projekte (mg/<projekt>/)

Ein Projekt = ein Ordner `mg/<projekt>/` mit `project.json` und `scene.html` (plus optional `img/`).
`mg/produce.py` macht daraus: Stimme Andrew (edge-tts, nur auf GitHub erreichbar) -> Timeline mit Wortzeiten ->
Frames (Playwright/Chromium) -> Musik + SFX (selbst synthetisiert) -> MP4.

## project.json
```json
{
 "title": "TikTok 2: ...",
 "size": [1080, 1920], "fps": 30, "scene": "scene.html",
 "voice": "en-US-AndrewMultilingualNeural", "rate": "+10%",
 "lead": 0.4, "gap": 0.25, "tail": 1.8,
 "music": {"bpm": 100, "mood": "minor", "energy": 0.7},
 "lines": [ {"text": "First sentence.", "min_start": 0.5}, {"text": "..."} ]
}
```
- Stimme und Rate NIE aendern. `mood`: minor | major | tense. `energy` 0..1 (Drums ab 0.3).
- `min_start` (Sekunden) zwingt eine Zeile spaeter zu starten (z. B. Platz fuer ein Intro ohne Sprache).
- Eine Zeile = ein Satz bzw. ein Szenenschritt. Optional pro Zeile `"spec": {...}` (frei, die Szene liest es aus `MG.TL.lines[i].spec`).

## scene.html (Vertrag)
- Laedt `<script src="../lib/core.js"></script>` (Objekt `MG`).
- `window.setTimeline(tl)`: bekommt `{lines:[{text,start,end,words:[[wort,von,bis],...],spec}], dur}` (Wortzeiten relativ zum Zeilenstart). Mindestens `MG.TL = tl` setzen.
- `window.draw(t)`: zeichnet den Zustand zur Zeit t (Sekunden) **deterministisch** (kein Date.now, kein Math.random, keine CSS-Transitions/Animations; alles aus t berechnen). Frames werden einzeln und parallel in mehreren Browsern gerendert.
- `window.sfxEvents()`: Liste `{k, t, ...}`. Arten: whoosh(d), swish(d,pan), tap, beep(f), chime, riser(d), impact, shimmer, pop, ding, tick(f), cash, error, thud, type(n), heartbeat(n). Zeiten aus der Timeline ableiten (`MG.L(i).start`).
- Bilder: `MG.preload([...])` aufrufen, dann wartet der Renderer auf `window.ready`.
- Helfer: `MG.cl(t,a,b)` (0..1), `MG.ez` (ease-out), `MG.ei` (ease-in-out), `MG.bo` (Overshoot), `MG.el` (elastisch), `MG.lerp`, `MG.L(i)` (Zeile i, negativ = von hinten), `MG.cur(t)` (aktuelle Zeile), `MG.fmt(v,d,pre,suf)`, `MG.rnd(seed)`,
  `MG.captions(t,{y,size,maxWords,hl,stageW})` -> HTML fuer Untertitel mit Wort-Hervorhebung, `MG.finish(stage,w,h)` (Vignette + Filmkorn einmal einfuegen), `MG.grainTick(t)` pro Frame.

## Qualitaetsregeln (vom Kanalbesitzer)
- Echte Animation: Objekte bewegen, bauen sich auf, verwandeln sich, Kamera faehrt durch 3D-Raeume (CSS 3D / SVG). **Keine** billigen Filter als Ersatz (kein reiner Ken-Burns-Zoom auf ein Standbild, kein Glitch, kein Wackeln, kein Staub-Overlay, keine fallenden Muenzen als Deko-Overlay).
- Filmreifer Einstieg: die ersten 3–5 s sind eine kleine, konkrete Kinoszene zum Thema (Beispiel tt01: Karte tippt aufs Terminal, Close-up, Flash-Uebergang). Starker Text-Hook oben.
- Alle 3–6 s ein neuer visueller Schritt; saubere Uebergaenge (Wischen, Match-Cut, Kamerafahrt, Flash), Sound-Effekt auf jedem Uebergang/Einblenden.
- Eine Zahl pro Szene, gross und lesbar. Untertitel-Zone (9:16: y 1330–1560) frei halten.
- Farben: dunkler, satter Hintergrund mit Tiefe (Verlaeufe, Licht), kraeftige Akzente (#ffd166 Gold, #35e08a Gruen, #ff5d5d Rot, #60a5fa Blau). Schrift Arial/Helvetica fett.
- Fakten: nur gerundete, belegbare Groessen, "roughly/typically/about" wo noetig. Keine Anlageberatung.

## Testen (lokal, ohne echte Stimme)
```
python3 mg/produce.py <projekt> --fake-tts --stills 0.5,2,4,8,15,30     # Einzelbilder -> output/mg_<projekt>/still_*.jpg
python3 mg/produce.py <projekt> --fake-tts --limit 8 --workers 4        # kurzes Testvideo der ersten 8 s
```
Die Fake-Stimme ist langsamer/ungenauer als Andrew; Zeiten immer aus der Timeline ableiten, nie fest verdrahten.
Rendern auf GitHub: Projektname in `mg/render_queue.txt` eintragen und pushen (Workflow "Motion Graphics Warteschlange").

## Farbschema ab 2026-10-19 (Alex' Wahl)
- Hintergrund: Himmelblau mit nur leicht dunklen Ecken -> `lib/theme_sky.py` (`apply(html)` in build_scene.py aufrufen).
- Gemini-Bilder: kraeftige, sonnige Farben, kein Grau/Braun/Sepia (Prompt-Zusatz `GEMINI_STYLE` in theme_sky.py).
- TikToks: immer Vollbild 9:16 (Vorlage mg/tt_million), kein dunkler Balken in der Mitte, obere Texte etwas tiefer.
- YouTube-Hook (ab 2026-10-19): die ersten ~5 Sekunden müssen packen – überraschende Zahl/These sofort im Bild und im ersten Satz, offene Frage ("…aber bis zum Ende siehst du, warum…"), kein ruhiger Titel-Einstieg; erste Szene mit Bewegung.
- TikToks (ab 2026-10-19): Englisch, ca. 30 s, eigenständig (keine Part-Serien); Aufbau: Hook + große Zahl ab Sekunde 0, offene Frage, Auflösung/Wendung, Kommentar-Frage am Ende (Vorlage mg/tt_banker).
- Sounds (ab 2026-10-20): KEIN 'riser' (anschwellendes Summen) mehr; nur etablierte Sounds: whoosh, swish, pop, ding, cash (Ka-ching), click, impact (Boom), tick, bell.
- Video 9 (yt_tax9, 2026-10-21): neue Szenentypen in mg/yt_tax9/sc9.js (hook=Steuerbescheid, score, rule=Splitscreen 2 Figuren, loan=Chart, step=Balken-Reset, share); Story mit wiederkehrenden Figuren Sam vs. Victor; Gegenargumente-Kapitel. Stempel in Vollbild-Szenen per x/y positionieren (nie ueber Gesichter).
- Workflow: Videos >95 MB werden als *.part in renders/ abgelegt (zusammensetzen: cat *.part > x.mp4).
- Musik (ab Video 9): leises Musikbett "music":{"style":"soft","bpm":76,"gain":0.3} + "sfx_vary":true (E-Piano, kein Schlagzeug, ca. 17 dB unter der Stimme, Ducking).
- TTS: Aufzaehlungen wie 'buy, borrow, die' rattert Andrew ohne Pause herunter -> als 'Step one: buy. Step two: borrow. ...' oder mit 'and' schreiben.
- TikTok-Regeln (Analyse 2026-10-22): 20-30 s; Loop (letzter Satz fuehrt in den ersten, z.B. '...the next time you hear:' -> 'You just won...'); Bildwechsel alle ~3-4 s (kurze Saetze, je eigenes Bild); Aufloesung am Ende; Beschreibung mit Keyword + 2-3 Hashtags; Vorlage mg/tt_lotto (laufender Zaehler oben).
- Gemini: Bilder kommen teils als kaputte <img> (naturalWidth 0) -> src neu setzen; bei 'nur textbasierte KI' ist das Tageslimit erreicht.
- TikToks: KEINE Hintergrundmusik (Alex 2026-10-22). Loop nahtlos: letzter Frame = erster Frame (gleiches Bild, gleicher Zaehler, Kamera zurueck auf Startzustand, Untertitel am Ende ausblenden), tail 0.1 s, letzter Satz geht grammatisch in den ersten ueber.
- Fakten vor jedem Video gegen Primaer-/serioese Quellen pruefen und Quellen nennen (Alex fand Zahlen verdaechtig).
- Figuren (2026-10-23): IMMER mg/lib/characters.py (SAM/VICTOR) woertlich nutzen; keine Ohren, keine Augenbrauen, keine Nase, nur Punktaugen + Strichmund. Alle Bilder eines Videos im selben Gemini-Chat erzeugen und auf das Referenzbild verweisen. Jedes Bild vor Verwendung auf Ohren/Brauen pruefen.

## Regel (Alex 2026-10-23): keine Phasen mehr, Musik folgt der Stimmung
- YT-Videos OHNE "Phase X"-Titelkarten. Übergänge sprachlich ("The first cause…", "So what can you do?"). YouTube-Kapitel nur in der Beschreibung.
- Musik: `"music":{"style":"adaptive","bpm":76,"gain":0.3}`. Im mk_project vor einer Zeile `M("tense"|"calm"|"bright")` setzen; gilt bis zur nächsten Änderung.
  calm = weiches E-Piano (C-Dur), tense = A-Moll-Pad + pulsierender Bass + leiser Herzschlag, bright = positiver Dur-Loop. Überblendung ~4 s, bleibt leise im Hintergrund.

## Stimme natürlicher (2026-10-23)
- Kein dynamisches loudnorm mehr pro Zeile (pumpte bei kurzen Sätzen den Anfang). Jetzt feste Verstärkung pro Zeile: `voice_gain()` in produce.py.
- Zusammengesetzte Wörter mit Bindestrich schreiben ("hundred-dollar bill"), sonst macht Andrew eine Pause ("hundred dollar … bill"). Wiederholungen wie "dollar … dollars" in einem Satz vermeiden.

## TikTok-Animationsstil (2026-10-25, Vorlage: mg/tt_debt)
- Dunkler Hintergrund + Punktmuster + blauer Glow, freigestellte Objekte (Gemini auf Magenta #FF00FF, 1:1), `python3 mg/lib/keyout.py src dst.png 900`.
- Pro Satz ein Objekt: Pop-in (elastisch), Wackeln/3D-Drehung, Ausgang nach oben; UI-Karten (iOS-Stil), Pills, Zähler. Sam als kleine freigestellte Figur.
- Loop: Hintergrund-Animation über ganze Zyklen von TL.dur, Hook-Objekt bei lt=0 ruhig (bob:0).

## TikTok-Musik (2026-10-25, Alex wollte eigene leise Musik passend zu Abschnitten)
- `"music":{"style":"tt","bpm":96,"gain":0.2,"duck_ratio":2}` (Alex 26.10.: 0.14 war zu leise) – leiser Groove (Kick/Shaker/Bass/Pluck), ~20 dB unter der Stimme.
- `spec.mood` = tense/calm/bright (gilt bis zur nächsten Änderung), `spec.cut: true` = kurzer Musik-Stopp vor der Zeile + tiefer Bass-Hit (Wendepunkte der Story).
- Kein Fade, damit der Loop nahtlos bleibt. Vorbild: @schraffur (Musik bricht bei Abschnittswechseln kurz ab).

## Feedback Alex zu tt_debt (2026-10-25) – fürs NÄCHSTE TikTok umsetzen
- Video gut. Nächstes Mal MEHR Animation. NUR WENN ES INHALTLICH PASST: Objekte bleiben über Satzgrenzen hinweg im Bild und bewegen sich weiter,
  statt zu verschwinden (z. B. Kreditkarte fliegt von der Mitte in die Ecke/zur Rechnung, schrumpft, dreht sich, wird Teil der nächsten Szene).
- Umsetzung: persistente Objekte mit Keyframes über die ganze Timeline (Position/Größe/Rotation je Zeile), Übergänge per Interpolation statt Exit/Pop-in.

## Referenz für mehr Animation: @wissentogo16 (ETF-Video, analysiert 2026-10-25)
- Maskottchen bleibt die GANZE Zeit klein unten rechts im Bild und reagiert (wackelt, wechselt Pose) -> bei uns Sam.
- Kleines Themen-Label oben (Emoji + 2–3 Wörter, z. B. "Der Motor", "Und die Kosten?"), wechselt pro Abschnitt.
- Alle ~2 s passiert etwas: 2–3 Beats pro Satz statt einem Objekt pro Satz.
- Objekte VERÄNDERN sich statt nur zu erscheinen: Baum wächst mit dem Zähler (57.000 -> 260.000 €), Glitzer-Partikel + pulsierender Ring beim Höhepunkt.
- Objekt verwandelt sich in Diagramm (Baum -> grüner Balken, zweiter Vergleichsbalken wächst dazu).
- Crash-Moment: roter Pfeil stürzt in Staubwolke, Bild wackelt, dann "-50 %" groß.
- Übergänge: schnelles Wegblenden mit Unschärfe, neues Objekt ploppt mit Sparkles rein.

## TikTok-Sprache (2026-10-25, final)
- Deutsch-Versuch mit Florian verworfen (Stimme gefiel Alex nicht). TikToks bleiben ENGLISCH mit Andrew (en-US-AndrewMultilingualNeural, +10%).
- Kompromiss (Alex ok): Themen mit internationalem Reiz wählen, Caption + Hashtags englisch/international (#money #finance #investing #personalfinance #fyp), keine deutschen Hashtags.

## Andrew mit mehr Emotion (2026-10-26, erster Test tt_car)
- Pro Zeile in project.json: `"rate"`, `"pitch"` (z. B. "+8Hz"), `"volume"` (z. B. "+10%"), `"pause"` (Sek. Stille davor).
- Faustregeln: Schock/Pointe schneller + höher + lauter; dramatische Zahl langsamer + tiefer; Wendung mit kurzer Pause davor.
- Text für Emotion schreiben: kurze Sätze, Fragen ("The worst?"), "..." für Spannungspausen, Ausrufe, "For nothing!".
- KEINE Stichwort-Fragen wie "The worst? ..." / "The best? ..." – klingt vorgelesen. Ganze, gesprochene Sätze: "The worst one is ...". "..." sparsam.

## Animationsstil YT 11 als Standard (Feedback 2026-10-26)
- Alex findet die Weltkarten-Animationen und alle anderen Animationen aus yt_bank11 "toll".
- Ab jetzt auch fuer TikToks (9:16) in diesem Stil arbeiten: Karten-Engine (mg/lib/mapdata.js, MAPP, Kamera-Zoom auf Land/Stadt, Pins, CLOSED-Stempel, Punkte-Wolken, Boegen fuer Wege/Lieferungen, Laender-Highlight), Zaehler, Balken-/Rangvergleiche, Scheck-/Karten-Objekte, Checklisten.
- Darauf aufbauen und pro Video etwas Neues ausprobieren (neue Kartentypen, Routen-Animationen, Vergleiche), nicht nur kopieren.

## Stimme & Musik am Stueck (Feedback 2026-10-26, tt_suez)
- Keine Pitch-Verschiebung (pitch) und keine Lautstaerke-Spruenge (volume) pro Zeile: ab +7 Hz/+8 % klingt Andrew wie eine andere Person. Emotion nur ueber Text, Satzzeichen und leichte rate-Unterschiede (+8 % bis +12 %).
- Musik-Stimmung hoechstens 2-3 Wechsel pro TikTok; keinen "bright"-Wechsel mit Cut kurz vor dem Ende – das faellt als Bruch auf.

## Hook-Format ab 2026-10-27 (Wunsch Kanalbesitzer)
- Videos (TikTok, wo passend auch YT) beginnen mit "Why you should never ..." / "Why you shouldn't ..." / "Why you should ..." als erstem Satz.
- Themen muessen wirklich spannend sein und viele Leute betreffen (Alltag + Geld + Geschichte), nicht trocken. Die Begruendung kommt als ueberraschende, belegte Geschichte/Zahl.
- Erster Satz = Hook (Titel gross im Bild ab Frame 0), danach sofort die erste ueberraschende Zahl.

## TikTok-Laenge ab 2026-10-27
- Ziel ca. 25 s (max. ~30 s): ~70 Woerter, 7-8 kurze Saetze, rate +16 %, lead 0.05 / gap 0.08, Szenenwechsel alle ~3 s, Ueberblendungen 0.25 s.
- Zaehler/Diagramme muessen exakt beim gesprochenen Wort stehen (bei kurzen Zeilen frueh starten: ab ~20 % der Zeile).

## TikTok-Themenliste (vom Kanalbesitzer abgesegnet, 2026-10-28)
- Why you should never buy a diamond ring (De Beers 1947 "A diamond is forever", Wiederverkaufswert)
- Why you should never tell a car dealer how you're paying (Gewinn ueber Finanzierung)
- Why you should never exchange money at the airport
- Why you should never go grocery shopping hungry
- Why you should never buy bottled water
- Why you should never accept the first salary offer
- Why you should never buy a phone on release day
- Why you should never buy a timeshare
- Why you should never ignore compound interest (Manhattan fuer 24 $)
- erledigt: Why you should never throw away your old LEGO (tt_lego)
- NICHT: Hyperinflation/"Geld unter der Matratze" (gefiel ihm nicht)

## Algorithmus-Erkenntnisse (dmscales, "Longform/Shorts Algorithm Explained", vom Kanalbesitzer geschickt 2026-10-28)
- YouTube muss sofort verstehen, WORUM es geht und FUER WEN: klarer Titel (Thema woertlich), Beschreibung mit Keywords + Kapiteln, Thumbnail mit klar erkennbaren Objekten/Gesichtern/wenig grossem Text (YouTube "liest" das Thumbnail).
- Nische konsequent halten (Geld/Wirtschaft erklaert) -> Zielgruppe wird schneller erkannt; keine Themen-Spruenge.
- Getestet wird in Wellen (kleine Gruppe -> mehr Impressions). Entscheidend: 1) CTR (Thumbnail+Titel+Idee, Schnitt ~4-5 %, <3 % wird nicht gepusht), 2) Retention (wichtiger als CTR: Kurve flach + hoch, kleiner Anfangs-Knick -> Hook!), 3) Session-Zeit.
- Steiler Abfall am Anfang = Hook schlecht; steile Kurve insgesamt = Story/Idee schlecht.
- Shorts: Hook ab Frame 0, perfekte Retention kann ein Short retten; Loop -> >100 % Wiedergabe; breit verstaendliche Animations-Themen gehen auch auf neuen Kanaelen viral.
- Kanal "legit" wirken lassen: Profilbild, Banner, Beschreibung, gleichmaessiges Branding.

## Ablauf ab 2026-10-29 (Wunsch Kanalbesitzer)
- VOR jedem neuen Video/TikTok/Short erst die Idee (Thema + Hook + kurzer Ablauf) vorschlagen und auf sein OK warten – erst dann recherchieren/Bilder erzeugen/bauen.
- Nicht jedes Video mit Schiffen/Karten "auf Krampf" – Karte und Schiffsthemen nur, wenn es wirklich passt; Themen abwechseln.

## Bewertung von Aufrufen (Alex 2026-10-29)
- Shorts-Aufrufe sind viel leichter zu bekommen als Aufrufe auf langen Videos. 100 Aufrufe auf einem langen Video zählen mehr als 1.000 auf einem Short.
- In Analysen Shorts und lange Videos getrennt bewerten. Bei langen Videos vor allem auf Aufrufe, CTR, Wiedergabezeit und Abos achten, nicht auf rohe Shorts-Zahlen.

## Langform-Einstieg für Hover-Vorschau (Erkenntnis Alex 2026-10-30)
- Viele Aufrufe langer Videos kommen aus der YouTube-Suche per Hover-Vorschau (Video spielt kurz an, ohne Klick). Beim Bank-Video wurde in den ersten Sekunden nicht klar, was passiert -> niemand blieb.
- Darum ab Sekunde 0: worum es geht + größte Zahl/These sofort als großer Text im Bild (Vorschau läuft oft stumm) und im ersten Satz; Bewegung ab Frame 0; kein Titel-/Logo-Intro.
- Die ersten ~5 s müssen auch ohne Ton verständlich und neugierig machend sein (Frage/Konflikt sichtbar).

## Shorts-Stil verbindlich (Alex 2026-10-31)
- Shorts IMMER im hellen Sky-Stil wie tt_svb / ys_felicity / tt_suez (Vorlage: mg/tt_svb/scene.html bzw. mg/ys_eiffel): heller Himmel-Verlauf, Karte (hellblau/weiß) wo passend, große Gemini-Hauptobjekte, Überblendungen. KEIN dunkler Navy-Hintergrund wie ys_knight (Knight + Eiffel v1 wurden deshalb abgelehnt / liefen schlecht).
- Gemini-Bilder holen: im Gemini-Tab per JS als PNG herunterladen (<a download>) -> landet in C:\Users\Alex\Downloads -> device_stage_files -> keyout.py.

## Musik "suspense" (ab 31.10.2026, Wunsch Alex: Musik soll Spannung aufbauen, damit Leute länger schauen)
- style="suspense": Hook leise (Drone, tickende Uhr, Herzschlag) -> ab Zeile 1 Aufbau (Puls-Bass, Streicher-Tremolo wird heller,
  Uhr doppelt so schnell, Riser) -> am ersten spec.cut 0,4 s Stille + Boom + voller ttdark-Beat (Drop) -> letzte Zeile zurück auf Hook-Niveau (Loop).
- spec.cut deshalb auf den Höhepunkt der Story legen (die krasse Zahl / der Wendepunkt), nur EIN cut pro Short.
- Helle Hintergründe bevorzugt (Alex 31.10.: "hellere Hintergründe kommen besser an").

## Sam-Unterbrechung "FOLLOW!!" (Alex 31.10.2026)
- Sams Schrei-Zeile: GLEICHE Stimme (kein Pitch! Alex: "hört sich komplett anders an"), nur rate +22%, volume +50%, leichte Kompression +3 dB (afx).
  Erzähler (Andrew) bleibt immer ohne Pitch/Volume-Änderung.
- Platzierung direkt NACH dem Höhepunkt, harter Schnitt (kein Swipe), ~2,5 s, danach "Anyway." vom Erzähler. Nicht in jedem Video (Test: 2–3 mit, 2–3 ohne).
- 31.10. 23:00 Alex: Vokal-Dehnung ("Waaaait", stretch) klingt "komplett anders" -> NICHT verwenden. FINAL für Sam-Schrei: Text "WAIT!!! FOLLOW for more stories like this!!!", rate +22%, volume +50%, afx leichte Kompression +3 dB, KEIN pitch, KEIN stretch.

## Musik: "cinematic" ersetzt "suspense" (Alex 31.10. 23:30: Spannungs-Sound "nervig")
- suspense NICHT mehr verwenden (Ticken, Rausch-Riser, Tremolo nerven).
- Standard für Shorts: style="cinematic" = Doku/Trailer-Stil: Klavier-Ostinato in Moll (Am F C G), warme tiefe Streicher,
  weiche tiefe Pulse; Aufbau über Lautstärke, Oktav-Dopplung, weiche Taiko-Trommeln; am spec.cut 0,4 s Stille + Boom + ttdark-Beat.
- KORREKTUR 31.10. 23:35: Alex meinte NICHT die Musik, sondern das steigende Riser-Geräusch (wird lauter + höher, z. B. am Anfang und vor dem Drop).
  -> SFX 'riser' NIE verwenden; Rausch-Riser in music_suspense standardmäßig aus. Musik "suspense" (ohne Riser) bleibt Standard; "cinematic" als Alternative.

## TikTok-Serie "Roundhead Island" (Alex 2026-11-05, Vorlage: FC-Asche-Video)
- DEUTSCH (Alex 05.11.: "erstell die Videos auf deutsch"), Stimme weiter Andrew (Multilingual spricht deutschen Text), Sam spricht in Ich-Form.
- Format: "Tag N", 1 Follow = 1 Bürger, Ziel "reichstes Land der Welt", am Ende 2 Optionen + "Der Top-Kommentar entscheidet". Nächste Folge setzt den Gewinner-Kommentar um und zeigt die echte Follower-Zahl als Einwohner.
- Technik NEU: echte 3D-Welt mit eigener WebGL-Engine mg/lib/gl3d.js (Low-Poly, Flat Shading, Sonnen-Schatten, Wellen-Shader, Schaum, Nebel, Canvas-Texturen, Hologramm-Transparenz, Projektion für HTML-Overlays) + animierter Sam mg/lib/samrig.js (Gelenke, Lippen-Flattern nach Wortzeiten, Blinzeln). Vorlage: mg/ri01.
- three.js/Kenney-Downloads sind aus dem Container gesperrt -> alles selbst gebaut, läuft im normalen produce.py (Chromium-WebGL/SwiftShader).
- 05.11. Alex: Stimme bleibt ANDREW (alle 18 Sprecher angeboten, abgelehnt). Musik: style="playful" (fröhlich-lustig wie Vorbild: Pizzicato-Bass, Ukulele, Xylophon, Shaker), LEISE (gain 0.13), viele SFX, ab und zu Meeresrauschen ("wave") + Möwen ("gull").
- Grafik "realistischer, nicht verpixelt": glatte Normalen (.smooth()), Gelände-Shader (terrain:1, Gras/Sand-Noise), Wasser mit Reflex/Fresnel, Grasbüschel + Blumen, Supersampling 1,35x (World(..., 1.35)).
- RENDERN schwerer 3D-Szenen: NICHT mg-batch (1 Runner, >1 h), sondern mg-chunks.yml (Stimme 1x, 12 Runner je ~90 Frames, zusammensetzen; ~10 Min). Start: Workflow "Motion Graphics in Teilen" per workflow_dispatch oder mg/chunk_queue.txt ändern (Projektname).
- 2026-11-07 Alex: "Grafik um ein Vielfaches besser, eher wie ein moderner Cartoon, weniger Pixel, alles smoother" -> NEUER STANDARD für Roundhead Island:
  `w.toon = true` (gl3d.js): weiche Cel-Schattierung (2 Lichtbänder), farbige kühle Schatten statt Grau, Randlicht, weichere 16-Tap-Schatten, ruhigere Gras/Sand-Farben,
  dunkle Tusche-Umrisse um alle 3D-Objekte (passend zu Sams Umriss; `outline:false` für Gras, Wolken, Möwen, Wege, Wasser/Gelände automatisch aus),
  runde Formen (ico Detail 3, Zylinder 16–18 Segmente, Büsche aus 3 Kugeln), Supersampling 2x (World(..., 2)), 60 fps, crf 18.
  Rendern über mg-chunks jetzt mit 20 Runnern.

## Ablauf ab 2026-11-16: VOLL AUTOMATISCH (Alex, ersetzt "Ablauf ab 2026-10-29")
- Alle 2 Tage ein Short, alle 3 Tage ein langes Video: selbst Thema wählen, Fakten belegen, bauen, Sichtprüfung, hochladen, ÖFFENTLICH auf 19:00 planen.
- KEINE Rückfragen mehr ("Idee ok?", "hochladen?"). Voraussetzung: Alex' PC/Chrome ist an; sonst melden und abbrechen.
- Laufend auswerten, welche Themen UND welche Art von Animation (Szenentypen, Objekte, Hook-Bild, Farben, Sam, Karte, Zähler) gut ankommen, und das in die nächsten Videos einfließen lassen.

## NEUE ANIMATIONS-REFERENZ (Alex 2026-11-18): https://youtube.com/shorts/R-mWVMM-LAs
- Alex: "Bei den Shorts und Videos mehr in diese Richtung der Animation gehen – probiere das Beste draus zu machen."
- Gilt für ALLE kommenden Shorts UND Langvideos.
- 18.11.: noch NICHT analysiert (Chrome auf Alex' PC nicht erreichbar, Seite ohne Browser nicht lesbar).
- NÄCHSTER LAUF MIT CHROME, VOR dem Bau des nächsten Videos: Short in Chrome öffnen, alle ~1–2 s Screenshot (pausieren/vorspulen),
  Stil genau festhalten (Zeichenstil, Figuren, Kamera/Bewegung, Übergänge, Text/Untertitel, Farben, Tempo, Sound/Musik, Hook in Sek. 0–3)
  und hier als Abschnitt "Stil R-mWVMM-LAs" eintragen. Danach Engine/Vorlage entsprechend anpassen (bestehende Sky-/Code-Objekte nur, wo es passt).
- Keine Figuren/Logos/Grafiken des Referenzkanals kopieren – nur Machart übernehmen.

## Stil R-mWVMM-LAs (analysiert 19.11.2026, 12 Standbilder 0–58 s angesehen)
- Video: "Why Samurai Feared The Flying Thunder" (@RicksClips3000), 59 s, ~21.000 Likes. Erzählte GESCHICHTE mit Figuren, keine UI/Zahlen-Karten.
- Look: flache 2D-Strichfiguren mit großem weißem Rundkopf (dicke schwarze Kontur, Punkt-/Strichaugen, Schweißtropfen, Mimik), Kostüme
  (Kimono, Hut, Rüstung) – eingesetzt in eine aufwendige 3D-Welt (Spiel-Engine-Look: Nacht mit Mond, Lagerfeuer, Zeltinneres mit Teppich, Mauern, Gras).
- Kamera: echte 3D-Kamerafahrten und Einstellungswechsel alle ~2–3 s: Totale (Lager bei Nacht), Nahaufnahme Gesicht, Über-die-Schulter, Objekt-Close-up
  (3D-Bombe rollt ins Bild), Figuren gehen/schleichen durchs Bild, Dialog zwischen 2–3 Figuren, Gruppen um ein Objekt.
- Objekte: 3D (Bombe, Fass, Zylinder mit Lunte), Effekte (Blitze/Explosion), Licht (Fackeln, Laternen).
- Text: NUR Untertitel, 1–2 Wörter gleichzeitig, weiß fett mit schwarzer Kontur, Bildmitte unten (~y 70 %). Kein Titel/Zähler im Bild.
- Hook Sek. 0: Figur steht schon mitten in der Szene und handelt (rollt die Bombe), erster Satz startet sofort.
- Umsetzung bei uns: gl3d-Toon-Welt (wie Roundhead Island/Ponzi) + MG_SAM-SVG-Figuren (samrig, Kostüme über sw/pa/hat) projiziert in die 3D-Szene,
  Story-Erzählung mit Figuren in Aktion, viele Einstellungen, Untertitel 1–2 Wörter (maxWords 2) in der Mitte. Erster Test: ys_bridge (Brooklyn-Bridge-Betrug).
- Langvideo im neuen Stil (yt_heists18, 2026-11-19): Vorlage mg/yt_heists18 (p1_base.js = Sets/Licht-Presets/Figuren-Looks/Shot-Registry SHOT[name]={set,light,cam,upd,figs,ui,sfx}/Kapitelkarten; je Fall eigenes Set-Modul). 
  HTML-Overlays (z. B. Gitterstäbe) nie mit z-index über die Untertitel legen; Sets ohne Boden prüfen (Wald!); Labels erst nach der Kapitelkarte (Start + 2,7 s) einblenden.

## THUMBNAILS ab 2026-11-26 (Alex: "die Thumbnails müssen viel besser aussehen – wenn Claude das nicht gut hinbekommt, wende dich an Gemini")
- Langvideo-Thumbnails NICHT mehr aus der eigenen 3D-/HTML-Engine rendern (wirkten billig: Low-Poly, matte Farben). Stattdessen:
  1. Hintergrund-Illustration in Gemini (Alex' Chrome, gemini.google.com) erzeugen. Prompt-Bausteine: "YouTube thumbnail background, 16:9, polished modern 2D cartoon
     illustration, thick clean dark outlines, vivid saturated colors, high contrast, cinematic lighting", EIN klares Hauptmotiv + Figur mit starker Emotion,
     "keep the upper-left third calm and dark (empty space for title text)", "Absolutely NO text, letters, numbers or logos".
     Figur immer: "big perfectly round smooth cream-colored head, NO ears, NO eyebrows, NO nose, two small solid black dot eyes" (+ Kostüm). Alle Thumbnails im selben Gemini-Chat
     ("same style as before") -> einheitlicher Kanal-Look. Ergebnis IMMER ansehen (Ausschnitt Gesicht): Brauen/Ohren -> Gemini um Korrektur bitten.
  2. Download per JS (<a download>, Canvas -> PNG) nach C:\Users\Alex\Downloads -> device_stage_files.
  3. Text lokal drauf (scharf, eigene Schrift): `python3 mg/lib/thumb_text.py <bg.png> '<ZAHL>' '<ZEILE 2>' '<ROTES BAND>' <out.jpg>` -> 1280x720,
     große goldene Zahl oben links (Inter Black, dunkle Kontur), max. 2 Zeilen + rotes Band, max. ~5 Wörter insgesamt.
  4. Fertiges Thumbnail ansehen (auch verkleinert auf Handy-Größe denken), dann im Studio hochladen (Thumbnail-file-input), href-Video-ID prüfen, Speichern.
- Erste Beispiele: mg/yt_treasure19/thumb_v2.jpg ($17 BILLION, Wrack + Schatz + Taucher), mg/yt_heists18/thumb_v2.jpg ($500M OF ART, Museum + falscher Polizist).
- Shorts: kein eigenes Thumbnail nötig, aber das erste Bild (Hook-Frame) muss genauso klar sein: ein Motiv, große Zahl, wenig Text.

## NEUER STANDARD-LOOK ab 30.11.2026: c3-Engine (Alex: Animation, Design und Hintergründe des Skills "cartoon-audio-short" gefallen ihm besser)
- Gilt für ALLE neuen Shorts UND Langvideos. Stimme bleibt Andrew (edge-tts, produce.py), Untertitel bleiben (1–2 Wörter, weiß mit schwarzer Kontur, Mitte unten).
- Engine: mg/lib/c3/ (README dort). Ersetzt gl3d/samrig für neue Videos. Look: flache Rundkopf-Figuren als Karten (toon.js, dicke Pflaumen-Kontur, Mimik)
  in einer gemalten 3D-Welt (paint.js: Kopfstein, Gras, Stein, Holz, Dächer, Fassaden mit Fenstern/Läden, Wolken), schwarze Tusche-Umrisse, Tiefenunschärfe,
  Zwei-Ton-Licht (day / golden / night), Farbkorrektur. Figuren OHNE Augenbrauen, Ohren, Nase (STYLE in toon.js).
- Vorlage: mg/c3_test/scene.html (Szene bauen, pro Bild E.render(t,{light,cam,dof,people,fx})). Untertitel/Labels als HTML-Overlay mit mg/lib/core.js darüber.
- Rendern: ~3 s/Bild -> immer mg-chunks.
- Regeln aus dem Skill:
  - Reaktionen/Aktionen 0–3 Frames VOR dem zugehörigen Wort (Wortzeiten aus der Timeline).
  - Kamera nie 4+ Frames starr: jede Halte-Einstellung kriecht leicht; Gleitfahrten 18–45 Frames (smootherstep), Reveals easeOut, 3–5° Roll bei Drama, 7-Frame-Shake bei Aufprall.
  - Kontinuität: lieber durchgehende Fahrten (Rückzoom aus Close-up in die Totale, Push ins Objekt); harter Schnitt nur bei Orts-/Zeitsprung, dann 6-Frame-Weißblitz (shot.flash).
  - Einstellungsgrößen abwechseln: Hook-Nah -> Totale -> Zweier -> Insert aufs Schlüsselobjekt -> Reaktions-Close-up -> Umgebungsfahrt zur Pointe. Licht als Takt (Tag normal, golden = Drama, night = Erklärung/Krimi).
  - Figuren nie eingefroren: Blinzeln (fo.blink), Kopf-Tilt/Bob auf betonten Wörtern, Wechsel der Mimik (fo.expr); Aktionen mit Ausholen -> Überschwingen -> Ausfedern.
  - Tiefenschärfe (dof.cInf 8–14) nur bei Nah/Halbnah, Fokus auf die Augen; Totalen scharf (cInf 0).
  - 9:16-Bildbreite: halbe Breite = d·tan(hfov/2), hfov = 2·atan(tan(vfov/2)·0.5625) -> bei 4 m und fov 40 nur ±0,8 m; Figuren in die Tiefe staffeln.
  - Pointe/Wendung: Musik-cut, tiefer Hit, Push-in mit Roll; letzte physische Aktion landet auf dem letzten Wort.
  - Zusätzliche QA nach dem Render: `ffmpeg -vf freezedetect=n=0.001:d=0.4,blackdetect=d=0.1 -f null -` (ersetzt nicht die Sichtprüfung).
- Musik-Lautstärke wie bisher (leise, ~17–20 dB unter der Stimme), NICHT die 6 dB aus dem Skill.
- c3-Praxis (ys_coin, 01.12.2026): gültige Mimik (fo.expr) nur neutral, stern, grin, laugh, whistle, nervous, shock, relief, dazed, pained, smile, lick (andere -> Absturz 'eye').
  9:16 ist schmal: Figuren nah an die Bildachse stellen (bei 5 m und fov 40 nur ±0,9 m), bewegte Objekte mit eigener Kamera-Funktion verfolgen (camFn). Leuchtende Objekte (Gold) als MeshBasicMaterial + HTML-Glow (mix-blend screen).
  Seitenfigur schiebt: bodySide mode 'push' pose 1; Hammer/Axt in der Hand: fo.prop = ['axe', 0..1] (0 = ausgeholt, 1 = Schlag). Vorlage: mg/ys_coin/scene.html.

## KEINE BENACHRICHTIGUNGEN MEHR (Alex 13.12.2026, ersetzt Schritt F der Routine)
- Alex wörtlich: "Ich brauche keine Updates mehr, ab jetzt nur noch hochladen, und das musst du auch nicht ansagen. Wenn ich Fragen habe, frage ich selber."
- Ab sofort KEINE PushNotification mehr senden – weder bei Uploads/Planungen noch bei Analysen, Problemen oder nicht erreichbarem PC. Alles nur in mg/KANAL_STATUS.md festhalten.

## NEUAUSRICHTUNG (Alex 13.12.2026: "Grafik/Animation billig" + "Themen/Inhalt" ziehen nicht)
- c3-Look (Low-Poly-3D in SwiftShader) und Raub-/Geld-Themen werden NICHT weitergeführt.
- THEMEN neu: erzählte Geschichte statt Geld – "Why X feared Y" / kuriose, wahre Geschichts-Momente (Kriege, Erfindungen, Katastrophen, Entdecker, Antike),
  Format wie Alex' Referenz R-mWVMM-LAs (Samurai/Flying Thunder, 59 s, ~21.000 Likes). Ein Held, ein Konflikt, eine Wendung; Fakten weiter 100 % belegt.
- GRAFIK neu: hochwertige 2D-Illustrationen aus Gemini (Qualität wie die Thumbnails: dicke Konturen, satte Farben, Kinolicht) statt selbstgebauter Low-Poly-Welten.
  Jede Einstellung in Ebenen: Hintergrund ohne Figuren + Figuren/Objekte auf Magenta (keyout.py) -> 2,5D-Parallax-Kamerafahrten, Figuren mit Puppet-Bewegung
  (Atmen, Kopf, Arme, Gehen), Effekte (Rauch, Funken, Licht), harte Schnitte alle 2–3 s. Kein reiner Ken-Burns auf einem Standbild.
  Figuren-Regel bleibt: runder cremefarbener Kopf, Punktaugen, keine Ohren/Brauen/Nase; alle Bilder eines Videos im selben Gemini-Chat.
  Für einzelne 3D-Hero-Einstellungen optional Blender/Cycles-Pipeline (wie mg/erd18, blender-chunks.yml).
- Vorgehen: erst EIN Test-Short im neuen Stil (fällig 15.12.), Sichtprüfung besonders streng; Langvideos erst danach im neuen Stil.

## KEINE KANAL-BENACHRICHTIGUNGEN / BERICHTE (Alex 14.12.2026: "Stop keine Kanal Benachrichtigungen mehr")
- Weder PushNotification noch Lauf-Bericht an Alex. Lauf-Ende: nur KANAL_STATUS.md aktualisieren + pushen; Schlussantwort höchstens ein Wort ("Erledigt.").
- Gilt auch bei Fehlern/PC aus. Nur antworten, wenn Alex selbst etwas fragt.

## ANTWORTSTIL (Alex 13.12.2026)
- Jeden Lauf zu Beginn den Skill "anthropic-skills:caveman" laden und alle Antworten an Alex knapp im Caveman-Stil (Deutsch) schreiben.

## Neuer Stil umgesetzt: ys_rope (14.12.2026) = VORLAGE für Gemini-Ebenen-Videos
- mg/ys_rope/scene.html: layer(d,cam,html) = Parallax-Ebene (Hintergrund d≈.3–.5, Figuren d≈1–1.25), camLerp/shake, bg() (Cover 1188x2112),
  fig() = Puppet aus EINEM freigestellten Bild: Kopf per clip-path-Polygon (FIG.neck/h0/h1/hx) abgetrennt -> Kopf kippt/wackelt, Körper atmet (scaleY), Zittern, Lehnen, Spiegeln.
  waterFG() = Kopie des Hintergrunds unterhalb der Wasserlinie über Schiffe legen (Schiff "im" gemalten Wasser statt Wellenbalken). clawArm() = Balken dreht, Kette hängt senkrecht.
  WT(k,'wort') = Zeit eines Worts aus der Timeline (Aktionen auf das Wort legen). Effekte: drops, sweat, dust, bubble, giant (SVG).
- ys_rope/cut.py: Freistellen wie keyout.py, aber auf Bounding-Box zuschneiden (nicht quadratisch), Hintergründe 756x1344 -> 1188x2112.
- Gemini: alle Bilder im selben Chat; 9:16-Hintergründe "BACKGROUND with NO people", Figuren/Objekte auf Magenta. Qualität sehr gut, Figuren-Regel hält.
- DOWNLOAD-FALLE: Chrome erlaubt pro Tab nur EINEN automatischen Download (weitere werden still blockiert, auch per Gemini-Button).
  Lösung: erst alle Bilder erzeugen, dann NEUEN Tab mit dem Chat öffnen, nach oben scrollen (Bilder laden lazy), alle Bilder per JS in EIN Atlas-PNG
  (je 1400 px Zelle nebeneinander) zeichnen und einmal herunterladen -> device_stage_files -> zerlegen.
- JS-Aufrufe im Gemini-Tab max. ~40 s (sonst CDP-Timeout): senden und warten getrennt aufrufen. Senden-Button erst klicken, wenn er aktiv ist (sonst bleibt der Text stehen).
- Render: mg-batch (DOM, kein WebGL) ~13 Min. für 36 s.

## NEUAUSRICHTUNG 23.12.2026 (Alex live, ersetzt NEUAUSRICHTUNG vom 13.12.): 3D "Your Life As / Your Life If"
- "Why X feared Y"-Shorts im Gemini-2D-Stil gestoppt. Neu: "Your Life As …" / "Your Life If …" als 3D-Videos aus Blender, gut animiert und designt. Look wählt Alex aus 5 Vorlagen (mg/yl_styles).
- mg/yl_styles/scene.py: ein Skript, STY = film|clay|comic|mini|kino. Weiche Polster = sq() (Superellipsoid), Figuren = organic() (Kugelketten -> Voxel-Remesh -> Glättung), Posen pro Frame in pose() per numpy (keine Keyframes, läuft in Blender 4.2 und bpy 5.x).
- Lokal testen: pip install bpy (Python 3.13), dann python scene.py -- <OUT> stills=0,80 pct=40 samples=14. Voller Render: mg/blender_chunks_queue.txt.
- Falle: UV-/Netzänderungen pro Frame brauchen mesh.update() + update_tag(), sonst friert das Display bei use_persistent_data ein. Reparatur ohne Vollrender: Option patch=1 (nur Handybereich rendern), patch=box gibt die Kästen aus.
- Renderzeit auf GitHub bei 1440x810 mit 28–90 Samples: 35 min (comic/mini) bis über 2 h (film/kino). Für lange Videos Samples/Volumen reduzieren.
- 23.12. Alex zu den 5 Looks: "alle nicht ganz so geil", wünscht Figuren "bisschen wie South Park, aber in 3D". Umsetzung: mg/yl_styles/karton.py – EIGENE gedrungene Figur (großer Kopf, kurze Beine, Zacken-Haare, lila Hoodie), keine South-Park-Figuren nachbauen. Schauspiel statt nur Kamerafahrt: Langeweile -> Stutzen -> Lachanfall, Katze genervt.
- Falle: matrix_basis verliert Scherung (flache Augen + gedrehte Lider) -> bake(): volle Matrix direkt in die Netzpunkte schreiben.
- Der automatische join in blender-chunks scheitert (23.12., 2x); danach mg/blender_join3_queue.txt "<name> 14 <run> <run> a0-19" nutzen.
