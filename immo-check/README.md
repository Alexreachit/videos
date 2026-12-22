# Immo-Check – Kaufprüfung für vermietete Eigentumswohnungen

Lokale Web-App, die für jedes Kaufobjekt beantwortet:

1. **Lohnt sich der Kauf?** Ampel grün/gelb/rot mit Score 0–100 und Begründung
2. **Monatlicher Cashflow** vor und nach Steuern
3. **Maximaler Kaufpreis**, bei dem deine Ziele noch erreicht werden (Zielpreis)
4. **Risiken und fehlende Daten**

> ⚠️ Die App ersetzt **keine Steuer-, Rechts- oder Finanzberatung**. Rechtswerte stehen mit Quelle und
> Prüfdatum in `config/recht.json` – vor einer Kaufentscheidung bitte selbst prüfen bzw. prüfen lassen.

---

## Installation und Start

Voraussetzung: Node.js ≥ 20 (getestet mit 22). Alles läuft lokal, ohne kostenpflichtige Dienste.

```bash
cd immo-check
npm install          # installiert Pakete und erzeugt den Prisma-Client
cp .env.example .env # nur falls .env fehlt (SQLite-Datei prisma/immo.db)
npm run setup        # legt die Datenbank an und lädt die 3 Demo-Objekte
npm run dev          # startet die App → http://localhost:3000
```

Weitere Befehle:

| Befehl | Zweck |
|---|---|
| `npm test` | alle Tests (Rechenmodul, Pflicht-Testfall, Demo-Objekte, Import-Parser) |
| `npm run build && npm start` | Produktionsversion |
| `npm run seed` | Demo-Objekte erneut laden (vorhandene Demos werden ersetzt) |
| `npm run inserate` | Suchauftrags-Mails einmal abrufen (ohne laufende App) |
| `npm run lint` | Code-Prüfung |

Die Daten liegen in `prisma/immo.db`. Sicherung: Menü **Daten → Sicherung herunterladen** (JSON).

---

## Bedienung

### 1. Profil (Menü „Profil“)
Startwerte für jede Analyse: Eigenkapital, Reserve, Grenzsteuersatz, Ziel-Cashflow, Ziel-Mietausfall (10 %),
Mindest-DSCR, Standard-Finanzierung (Zins, Tilgung, Zinsbindung, EK-Einsatz) und die **Gewichte des Scores**
(Standard 35/20/15/15/10/5). Hier steht auch der **Rechtsstand** mit allen Quellen.
Vorbelegt sind deine Angaben (30.000 € EK, möglichst Vollfinanzierung, Mitteldeutschland, Cashflow ≥ 0 trotz 10 % Leerstand).
Werte mit Status „geschätzt“ (Grenzsteuersatz 30 %, Zins 4,3 %, Reserve) bitte durch deine echten ersetzen.

### 2. Schnellcheck
6 Eingaben (Kaufpreis, Wohnfläche, Kaltmiete, Hausgeld nicht umlagefähig, Bundesland, Baujahr) → sofort Ampel,
Cashflow, Zielpreis. Fehlende Werte werden aus dem Profil bzw. als markierte Schätzung ergänzt; die Ampel kann dann
**nie grün** werden, bis die Pflichtdaten belegt sind. „Als Objekt speichern“ übernimmt alles in die Detailanalyse.

### 3. Dashboard
Liste aller Objekte mit Ampel, Score, Cashflow, Zielpreis und Kaufstatus. Filtern, sortieren, Demos ein-/ausblenden,
Objekte kopieren/löschen, bis zu 5 Objekte zum **Vergleich** auswählen.

### 4. Detailanalyse (Objekt öffnen)
| Reiter | Inhalt |
|---|---|
| Übersicht | Ampel, Score mit Teilnoten, K.-o.-Kriterien, Risiken, fehlende Daten, Kennzahlen |
| Daten | Eingaben A–I. **Jeder Wert hat Quelle, Datum und Status belegt/geschätzt/fehlt.** „auto“ = aus Regeln abgeleitet (z. B. Grunderwerbsteuer aus Bundesland) |
| Finanzierung | mehrere Darlehen (Annuität, KfW mit tilgungsfreien Monaten, Sondertilgung, Anschlusszins), Tilgungsplan monatlich/jährlich |
| Prognose & IRR | Jahresprojektion, Diagramme, IRR über 10/15/20/30 Jahre inkl. Verkauf (Spekulationsfrist beachtet) |
| Stresstest | Szenarien pessimistisch/realistisch/optimistisch + Einzeltests (Zins +2/+4 %, 3/6 Monate Leerstand, Miete −10 %, Sonderumlage 10.000 €, Wert −20 %): Cashflow, DSCR, **wie lange die Reserve reicht** |
| Verhandlung | Zielpreis, Einstiegsangebot, datenbasierte Argumente |
| Checklisten | Besichtigung, Unterlagen, Notartermin (Standardlisten + eigene Punkte, Notizen) |
| Nach dem Kauf | Plan-Ist-Vergleich: monatliche Ist-Miete und Ist-Kosten erfassen, Abweichung und kumulierter Cashflow |

**Jede Kennzahl ist anklickbar** und zeigt Formel und eingesetzte Werte.
Oben rechts: Kaufstatus (gefunden → … → gekauft/abgelehnt) und **PDF-Bankreport**
(öffnet eine Druckseite → im Browser „Drucken → Als PDF speichern“).

### 5. Import (Menü „Import“)
Exposé-Text einfügen oder eine **PDF mit Textebene** hochladen. Ein kostenloser, lokaler Parser erkennt Kaufpreis,
Fläche, Zimmer, Baujahr, Miete, Hausgeld, Provision, Energiekennwerte, Adresse usw. und zeigt jede **Fundstelle**.
Nichts wird übernommen, bevor du die Werte bestätigst bzw. korrigierst. Übernommene Werte haben die Quelle „Exposé“.
Gescannte PDFs (Bilder) werden nicht erkannt – dann Text abtippen oder in der Detailanalyse erfassen.
Portale werden nicht automatisch ausgelesen (kein Scraping).

### 5a. Inserate automatisch (Menü „Inserate“)
Neue Inserate kommen **automatisch** in die App – über die Benachrichtigungs-Mails deiner Portal-Suchaufträge.
Es werden keine Portalseiten ausgelesen (das verbieten die Portale), sondern nur Mails, die du ohnehin bekommst.

**Einmalig einrichten (ca. 10 Minuten):**
1. Eigenes, kostenloses Postfach nur für Suchaufträge anlegen (z. B. Gmail). Bei Gmail: Zwei-Faktor-Anmeldung
   aktivieren und unter „App-Passwörter“ ein Passwort für „Immo-Check“ erzeugen.
2. Bei ImmoScout24, Immowelt und Kleinanzeigen mit dieser Adresse Suchaufträge anlegen
   (Eigentumswohnung kaufen, deine Orte + Umkreis, Preisgrenze, Benachrichtigung per E-Mail).
3. In `.env` eintragen (Vorlage in `.env.example`) und die App neu starten:
   ```
   IMAP_HOST="imap.gmail.com"
   IMAP_USER="deine-suchauftraege@gmail.com"
   IMAP_PASS="app-passwort"
   ```
4. Auf der Seite „Inserate“ deine **Schätzwerte** eintragen: typische Kaltmiete €/m² je Ort (z. B. aus dem
   Mietspiegel) und typisches nicht umlagefähiges Hausgeld €/m². Ohne diese Werte gibt es keine Rendite/Ampel –
   die App erfindet keine Mieten.

**Danach:** Solange die App läuft, ruft sie das Postfach alle 15 Minuten ab (`INSERATE_INTERVALL_MIN`).
Jedes neue Inserat erscheint mit Preis, Fläche, €/m², geschätzter Miete, Bruttorendite, Cashflow bei 10 % Leerstand,
Zielpreis und Vorab-Ampel; das Dashboard zeigt „X neue Inserate“. Mit **Prüfen** wird daraus ein vollständiges
Objekt (Werte aus der Mail = „belegt“, Schätzungen = „geschätzt“, Rest = „fehlt“); ☆ merkt, ✕ verwirft.
Gleiche Inserate werden nicht doppelt angelegt; Preisänderungen werden übernommen.
Die App liest die Mails nur – sie löscht, verschiebt und markiert nichts. Beim ersten Abruf werden die
Mails der letzten 30 Tage gelesen (`IMAP_TAGE_RUECKWIRKEND`).

Ohne laufende App: `npm run inserate` ruft einmal ab (z. B. per Windows-Aufgabenplanung oder cron).
Ohne Postfach: Suchauftrags-Mail als `.eml` speichern und unter „Inserate → Mail von Hand einlesen“ hochladen.

**Grenzen:** Die Mails enthalten meist nur Preis, Fläche, Zimmer und Ort. Die Vorab-Ampel ist deshalb eine
Vorauswahl – erst mit Exposé (Import) wird es eine echte Prüfung. Die Mail-Layouts der Portale ändern sich
gelegentlich; erkennt die App eine Mail nicht, bitte diese Mail als `.eml` zum Nachbessern des Parsers verwenden.

### 6. Vergleich
Bis zu 5 Objekte nebeneinander; der jeweils beste Wert je Zeile ist markiert.

### 7. Daten
Sicherung als JSON herunterladen/einspielen (ersetzen oder ergänzen), Export als CSV (Excel-tauglich, `;`) und XLSX,
Demo-Objekte laden/entfernen.

---

## Bewertungslogik (kurz)

- **Score 0–100** aus: Cashflow/Ziel-Erfüllung 35 %, Rendite 20 %, Risiko/Stress 15 %, Lage 15 %,
  Zustand/WEG 10 %, Datenqualität 5 % (Gewichte im Profil änderbar, `config/bewertung.json`).
- **Grün** nur wenn Score ≥ 65, Ziele erfüllt (Cashflow ≥ Ziel **bei 10 % Mietausfall**, DSCR ≥ Ziel),
  pessimistisches Szenario tragbar (Reserve ≥ 12 Monate, DSCR ≥ 0,9), **alle Pflichtdaten belegt** und kein K.-o.
- **Gelb**: Ziele erreichbar, wenn der Preis höchstens 20 % unter Angebot sinkt → **Zielpreis** wird angezeigt.
- **Rot**: sonst – und immer bei einem K.-o.-Kriterium (DSCR < 0,8, Erbbaurecht < 60 Jahre Restlaufzeit,
  Sonderumlage größer als Reserve, Mietrückstände, hohes Hochwasserrisiko, Beleihung > 115 %). K.-o. schlägt den Score.
- Erhaltungsrücklage: Zuführung senkt den Cashflow, ist steuerlich aber erst bei Verwendung abziehbar.
- Anschlusszins: nach Ablauf der Zinsbindung neue Annuität auf die Restschuld mit gleicher Tilgungsquote.

## Rechtsstand (Stand 16.12.2026)

Alle Sätze stehen in `config/recht.json` mit Quelle, Datum und Prüfstatus – nichts ist im Code fest verdrahtet.
Für deine Region online geprüft: Grunderwerbsteuer Sachsen 5,5 %, Sachsen-Anhalt 5 %, Thüringen 5 %;
AfA 2 %/2,5 %/3 % je Baujahr; 15-%-Grenze anschaffungsnahe Herstellungskosten; 10-Jahres-Frist §23 EStG;
Mietpreisbremse und Kappungsgrenze 15 % in Leipzig, Jena und Erfurt; §577a BGB; Gebäudemodernisierungsgesetz (ersetzt das GEG seit 29.07.2026).
GrESt anderer Länder und Notar-/Grundbuch-/Maklerpauschalen sind als „ungeprüft/Schätzung“ markiert.

## Demo-Objekte

Drei **erfundene** Beispielobjekte (Name beginnt mit „DEMO“, gelbes Banner, Quelle „Demo-Daten (erfunden)“):

| Objekt | Ergebnis |
|---|---|
| DEMO Leipzig-Gohlis, 165.000 € | rot (Score 45, K.-o. DSCR) |
| DEMO Halle-Paulusviertel, 92.000 € inkl. KfW-Darlehen | gelb (Score 49, Zielpreis ≈ 80.900 €) |
| DEMO Zeitz-Zentrum, 39.000 € | grün (Score 74) |

## Technik

Next.js 15 (App Router), TypeScript, Tailwind CSS 4, Prisma + SQLite, Recharts, decimal.js (centgenaues Rechnen),
Vitest. Das Rechenmodul (`src/lib/calc/`) ist von der Oberfläche getrennt und vollständig getestet
(inkl. Pflicht-Testfall in `tests/pflichttestfall.test.ts`).

```
config/          recht.json, bewertung.json, checklisten.json
prisma/          Schema, Migration, SQLite-Datei
scripts/seed.ts  Demo-Objekte laden
src/lib/calc/    Rechenmodul (Darlehen, Kennzahlen, Prognose/IRR, Ziele/Maxpreis, Stress, Bewertung, Verhandlung)
src/lib/         Feldkatalog, Mapping Eingaben → Rechenmodul, Import-Parser, Export, Datenbankzugriff
src/app/         Seiten und Server-Aktionen
tests/           Vitest-Tests
```

## Grenzen

- Keine OCR für gescannte PDFs.
- Steuer vereinfacht: persönlicher Grenzsteuersatz statt vollständiger Einkommensteuerberechnung, kein Soli/KiSt.
- Wertentwicklung, Mietsteigerung und Kostensteigerung sind Annahmen (im Objekt änderbar).
- Lage-Noten (Mikro/Makro, Hochwasser) gibst du selbst ein; es werden keine externen Daten abgerufen.
- Inserate kommen nur über Suchauftrags-Mails; Portale werden nicht ausgelesen. Der Mail-Parser ist mit
  nachgebauten Mails getestet – eine echte Mail jedes Portals sollte einmal geprüft werden.
