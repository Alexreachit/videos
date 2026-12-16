/**
 * Liest Werte aus einem eingefügten Exposétext (oder aus PDF extrahiertem Text).
 * Es wird nur übernommen, was wörtlich im Text steht; jede Fundstelle wird mitgeliefert.
 * Der Nutzer bestätigt alle Werte vor dem Speichern.
 */
import Decimal from "decimal.js";
import { parseDe } from "../format";

export interface Fund {
  key: string;
  value: string;
  fundstelle: string;
  status: "belegt" | "geschätzt";
  hinweis?: string;
}

const zahl = "(\\d{1,3}(?:[.\\s]\\d{3})+(?:,\\d{1,2})?|\\d+(?:[.,]\\d{1,2})?)";
const euro = "\\s*(?:€|EUR|Euro)";

function ausschnitt(text: string, idx: number, len: number) {
  const a = Math.max(0, idx - 25), b = Math.min(text.length, idx + len + 25);
  return (a > 0 ? "…" : "") + text.slice(a, b).replace(/\s+/g, " ").trim() + (b < text.length ? "…" : "");
}

function suche(text: string, re: RegExp): { m: RegExpExecArray; stelle: string } | null {
  const m = re.exec(text);
  return m ? { m, stelle: ausschnitt(text, m.index, m[0].length) } : null;
}

const geld = (s: string) => parseDe(s.replace(/\s/g, ""));

/** Grobe Zuordnung PLZ → Bundesland für die Suchregion; immer als "geschätzt" markiert. */
export function bundeslandAusPlz(plz: string): string | null {
  const p = Number(plz);
  if (!Number.isFinite(p)) return null;
  if (p >= 1000 && p <= 4579) return "SN";
  if (p >= 4600 && p <= 4639) return "TH"; // Altenburger Land
  if (p >= 4640 && p <= 4889) return "SN";
  if (p >= 4890 && p <= 4939) return "BB";
  if (p >= 6000 && p <= 6928) return "ST";
  if (p >= 7300 && p <= 7999) return "TH";
  if (p >= 8000 && p <= 9669) return "SN";
  if (p >= 98000 && p <= 99998) return "TH";
  if (p >= 38800 && p <= 39649) return "ST";
  return null;
}

export function exposeAuslesen(roh: string): Fund[] {
  const text = roh.replace(/ /g, " ");
  const f: Fund[] = [];
  const add = (key: string, value: string | null, stelle: string, status: Fund["status"] = "belegt", hinweis?: string) => {
    if (value !== null && value !== "" && !f.some((x) => x.key === key)) f.push({ key, value, fundstelle: stelle, status, hinweis });
  };
  let r;

  if ((r = suche(text, new RegExp(`Kaufpreis[^\\d\\n]{0,30}${zahl}${euro}`, "i")))) add("kaufpreis", geld(r.m[1]), r.stelle);
  if ((r = suche(text, new RegExp(`Wohnfläche[^\\d\\n]{0,25}${zahl}\\s*(?:m²|m2|qm)`, "i")))) add("wohnflaeche", geld(r.m[1]), r.stelle);
  if ((r = suche(text, /Zimmer(?:anzahl)?[^\d\n]{0,10}(\d+(?:,5)?)/i)) || (r = suche(text, /(\d+(?:,5)?)\s*-?\s*Zimmer/i))) add("zimmer", parseDe(r.m[1]), r.stelle);
  if ((r = suche(text, /Baujahr(?!\s*(?:der\s*)?Heizung)[^\d\n]{0,10}(1[6-9]\d{2}|20\d{2})/i))) add("baujahr", r.m[1], r.stelle);
  if ((r = suche(text, /(?:Etage|Geschoss|Stockwerk)[:\s]+([^\n,;]{1,25})/i))) add("etage", r.m[1].trim(), r.stelle);
  if ((r = suche(text, /\b(0[1-9]\d{3}|[1-9]\d{4})\s+([A-ZÄÖÜ][A-Za-zäöüßÄÖÜ\-]+(?:\s*\([A-Za-zäöü ]+\))?)/))) {
    add("plz", r.m[1], r.stelle);
    add("ort", r.m[2].trim(), r.stelle);
    const bl = bundeslandAusPlz(r.m[1]);
    if (bl) add("bundesland", bl, r.stelle, "geschätzt", "aus der PLZ abgeleitet – bitte prüfen");
  }
  if ((r = suche(text, /([A-ZÄÖÜ][A-Za-zäöüß\-]+(?:[ \t]+[A-ZÄÖÜ][A-Za-zäöüß\-]*)?[ \t]?(?:[Ss]traße|[Ss]tr\.|[Ww]eg|[Gg]asse|[Pp]latz|[Aa]llee|[Rr]ing)[ \t]+\d+[ \t]?[a-z]?)\b/))) add("adresse", r.m[1].trim(), r.stelle);
  if ((r = suche(text, /Adresse[:\s]+([A-ZÄÖÜ][^\n,]{2,40}\d+[a-z]?)/))) add("adresse", r.m[1].trim(), r.stelle);

  // Miete
  if ((r = suche(text, new RegExp(`(?:Netto-?kaltmiete|Kaltmiete|Ist-?Miete|Mieteinnahmen?)(?:\\s*(?:mtl\\.|monatlich|p\\.\\s?M\\.))?[^\\d\\n]{0,25}${zahl}${euro}(\\s*(?:p\\.\\s?a\\.|jährlich|/\\s?Jahr|im Jahr))?`, "i")))) {
    const v = geld(r.m[1]);
    if (v && r.m[2]) add("kaltmieteIst", new Decimal(v).div(12).toDecimalPlaces(2).toString(), r.stelle, "belegt", "Jahresmiete ÷ 12");
    else add("kaltmieteIst", v, r.stelle);
  }
  if ((r = suche(text, new RegExp(`(?:Stellplatz|Garage)(?:miete)?[^\\d\\n]{0,20}${zahl}${euro}\\s*(?:mtl|monatlich|/\\s?Monat)`, "i")))) add("stellplatzMiete", geld(r.m[1]), r.stelle);
  if (/\bvermietet\b/i.test(text) && !/\bnicht vermietet\b/i.test(text)) add("vermietet", "true", ausschnitt(text, text.search(/\bvermietet\b/i), 9));
  else if ((r = suche(text, /\b(bezugsfrei|leerstehend|frei ab)\b/i))) add("vermietet", "false", r.stelle);

  // Hausgeld – nur wenn klar getrennt, sonst Hinweis
  if ((r = suche(text, new RegExp(`(?:davon\\s+)?nicht\\s+umlage(?:fähig|fähiges Hausgeld)[^\\d\\n]{0,20}${zahl}${euro}`, "i")))) add("hausgeldNichtUmlagefaehig", geld(r.m[1]), r.stelle);
  if ((r = suche(text, new RegExp(`(?<!nicht\\s)umlagefähig(?:es Hausgeld)?[^\\d\\n]{0,20}${zahl}${euro}`, "i")))) add("hausgeldUmlagefaehig", geld(r.m[1]), r.stelle);
  if ((r = suche(text, new RegExp(`Hausgeld[^\\d\\n]{0,25}${zahl}${euro}`, "i")))) {
    f.push({ key: "_hausgeldGesamt", value: geld(r.m[1]) ?? "", fundstelle: r.stelle, status: "belegt", hinweis: "Hausgeld gesamt – bitte anhand Wirtschaftsplan in umlagefähig / nicht umlagefähig aufteilen" });
  }
  if ((r = suche(text, new RegExp(`(?:Erhaltungs|Instandhaltungs)r(?:ü|ue)cklage[^\\d\\n]{0,40}${zahl}${euro}`, "i")))) add("erhaltungsruecklageHoehe", geld(r.m[1]), r.stelle, "belegt", "prüfen: anteilig oder gesamt für die WEG?");

  // Kaufnebenkosten
  if ((r = suche(text, /(?:Käufer-?provision|Provision|Courtage|Maklerprovision)[^\d\n]{0,40}(\d+(?:,\d+)?)\s*%/i))) {
    const p = parseDe(r.m[1]);
    if (p) add("maklerSatz", new Decimal(p).div(100).toString(), r.stelle);
  } else if (/provisionsfrei|keine (?:Käufer)?provision/i.test(text)) add("maklerSatz", "0", ausschnitt(text, text.search(/provisionsfrei|keine (?:Käufer)?provision/i), 14));

  // Energie
  if ((r = suche(text, /Energieeffizienzklasse[:\s]*(A\+|[A-H])\b/i))) add("energieKlasse", r.m[1].toUpperCase(), r.stelle);
  if ((r = suche(text, /(?:Endenergie(?:bedarf|verbrauch)|Energiekennwert|Energieverbrauchskennwert|Energiebedarf)[^\d\n]{0,30}(\d+(?:,\d+)?)\s*kWh/i))) add("energieKennwert", parseDe(r.m[1]), r.stelle);
  if ((r = suche(text, /(Bedarfsausweis|Verbrauchsausweis)/i))) add("energieAusweisart", r.m[1][0].toUpperCase() + r.m[1].slice(1).toLowerCase(), r.stelle);
  if ((r = suche(text, /(?:Heizungsart|Heizung)[:\s]+([^\n,;]{3,40})/i))) add("heizungsart", r.m[1].trim(), r.stelle);
  if ((r = suche(text, /(?:Baujahr\s*(?:der\s*)?(?:Heizung|Anlagentechnik)|Heizung\s*Baujahr)[^\d\n]{0,10}(19\d{2}|20\d{2})/i))) add("heizungBaujahr", r.m[1], r.stelle);

  // Ausstattung
  if ((r = suche(text, /\b(Balkon|Loggia|Terrasse)\b/i))) add("balkon", "true", r.stelle);
  if ((r = suche(text, /\b(Personenaufzug|Aufzug|Fahrstuhl)\b/i))) add("aufzug", /kein(?:en)?\s+(?:Personen)?aufzug/i.test(text) ? "false" : "true", r.stelle);
  if ((r = suche(text, /\b(Tiefgarage|Stellplatz|Garage|Carport)\b/i))) add("stellplatz", "true", r.stelle);
  if ((r = suche(text, /\b(Denkmalschutz|denkmalgeschützt|Baudenkmal)\b/i))) add("denkmalschutz", "true", r.stelle);
  if ((r = suche(text, /\bErbbaurecht\b/i))) add("erbbaurecht", "true", r.stelle, "belegt", "Laufzeit und Erbbauzins aus Grundbuch/Vertrag ergänzen");
  if ((r = suche(text, /Sonderumlage[^\d\n]{0,40}(\d{1,3}(?:\.\d{3})*(?:,\d{1,2})?)\s*(?:€|EUR)/i))) add("sonderumlagenGeplant", geld(r.m[1]), r.stelle);
  return f;
}
