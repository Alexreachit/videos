/**
 * Übersetzt gespeicherte Felder (mit Status) in die Eingaben des Rechenmoduls.
 * Fehlende Werte werden NIE erfunden: Ableitungen (Grunderwerbsteuer aus Bundesland, AfA aus Baujahr)
 * stammen aus config/recht.json, Annahmen kommen aus dem Profil und sind als "geschätzt" markiert.
 */
import recht from "../../config/recht.json";
import bewertungCfg from "../../config/bewertung.json";
import { d } from "./calc/decimal";
import type { AnalyseInput, Darlehen, DatenStatus } from "./calc/types";
import type { BewertungsConfig, Merkmale, Note } from "./calc/bewertung";
import type { Ziele } from "./calc/ziele";
import type { VerhandlungsDaten } from "./calc/verhandlung";
import { FELD, STANDORT_KEYS, leer, type FeldMap, type FeldWert } from "./felder";

export const RECHT = recht;
export const BEWERTUNG_DEFAULT = bewertungCfg as unknown as BewertungsConfig;

export interface DarlehenPlain {
  id?: string;
  name: string;
  typ: "bank" | "kfw" | "sonstig";
  rest: boolean;
  betrag: string | null; // Euro
  sollzins: string;
  tilgung: string;
  zinsbindungJahre: number;
  anschlusszins: string | null;
  sondertilgung: string | null;
  tilgungsfreiMonate: number;
  quelle: string;
  status: DatenStatus;
}

export const heuteIso = () => new Date().toISOString().slice(0, 10);
const fw = (value: string | null, status: DatenStatus, quelle: string, datum = heuteIso()): FeldWert => ({ value, status, quelle, datum });

export function grunderwerbsteuer(land: string | null | undefined): { satz: string; quelle: string } | null {
  if (!land) return null;
  const l = (recht.grunderwerbsteuer.laender as Record<string, { satz: string; name: string; seit: string; pruefung: string }>)[land];
  return l ? { satz: l.satz, quelle: `config/recht.json: ${l.name}, seit ${l.seit} (${l.pruefung})` } : null;
}

export function afaSatzFuerBaujahr(baujahr: number | null | undefined): { satz: string; quelle: string } | null {
  if (!baujahr) return null;
  for (const r of recht.afa.linear as { fertigVon?: string; fertigBis?: string; satz: string; norm: string }[]) {
    const von = r.fertigVon ? Number(r.fertigVon.slice(0, 4)) : -Infinity;
    const bis = r.fertigBis ? Number(r.fertigBis.slice(0, 4)) : Infinity;
    if (baujahr >= von && baujahr <= bis) return { satz: r.satz, quelle: `${r.norm} (config/recht.json)` };
  }
  return null;
}

/** Rechtliche Hinweise zum Ort aus config/recht.json */
export function ortsrecht(ort: string | null | undefined) {
  if (!ort) return null;
  const orte = recht.mietrecht.orte as Record<string, Record<string, unknown>>;
  const key = Object.keys(orte).find((k) => k.toLowerCase().startsWith(ort.trim().toLowerCase().split(" ")[0]));
  return key ? { ort: key, ...orte[key] } : null;
}

// ---------------- Profil

export const PROFIL_FELDER: { key: string; label: string; typ: "geld" | "prozent" | "zahl" | "text" }[] = [
  { key: "eigenkapitalGesamt", label: "Eigenkapital gesamt", typ: "geld" },
  { key: "reserve", label: "Unantastbare Reserve", typ: "geld" },
  { key: "nettoeinkommen", label: "Nettoeinkommen/Monat", typ: "geld" },
  { key: "freieRate", label: "Freie Rate/Monat", typ: "geld" },
  { key: "grenzsteuersatz", label: "Grenzsteuersatz", typ: "prozent" },
  { key: "region", label: "Suchregion", typ: "text" },
  { key: "objektart", label: "Objektart", typ: "text" },
  { key: "strategie", label: "Strategie", typ: "text" },
  { key: "zielCashflowMonat", label: "Ziel: Cashflow vor Steuern/Monat (mind.)", typ: "geld" },
  { key: "zielMietausfall", label: "Ziel gilt bei Leerstand von", typ: "prozent" },
  { key: "zielNettorendite", label: "Ziel: Nettomietrendite (mind.)", typ: "prozent" },
  { key: "zielDscr", label: "Ziel: DSCR (mind.)", typ: "zahl" },
  { key: "standardEigenkapitalEinsatz", label: "Standard-Eigenkapitaleinsatz je Objekt", typ: "geld" },
  { key: "standardZins", label: "Standard-Sollzins", typ: "prozent" },
  { key: "standardTilgung", label: "Standard-Tilgung", typ: "prozent" },
  { key: "standardZinsbindung", label: "Standard-Zinsbindung (Jahre)", typ: "zahl" },
  { key: "standardMietausfall", label: "Standard-Mietausfallwagnis", typ: "prozent" },
];

/** Startprofil aus den Angaben von Alex (16.12.2026). Fehlendes bleibt "fehlt", Annahmen sind "geschätzt". */
export function startProfil(): FeldMap {
  const q = "Angabe im Chat 16.12.2026";
  return {
    eigenkapitalGesamt: fw("30000", "belegt", `${q}: ca. 30.000 € verfügbar`),
    reserve: fw("30000", "geschätzt", `${q}: 30.000 € möglichst nicht anfassen → als Reserve gewertet`),
    nettoeinkommen: fw(null, "fehlt", ""),
    freieRate: fw(null, "fehlt", ""),
    grenzsteuersatz: fw("0.30", "geschätzt", "Annahme – bitte eigenen Grenzsteuersatz eintragen"),
    region: fw("Leipzig, Halle, Jena, Erfurt, Gera, Naumburg, Zeitz, Weißenfels", "belegt", q),
    objektart: fw("ETW", "belegt", `${q}: eine Wohnung zur Vermietung`),
    strategie: fw("Cashflow", "belegt", `${q}: nach Zinsen und Tilgung mindestens ±0 trotz 10 % Leerstand`),
    zielCashflowMonat: fw("0", "belegt", q),
    zielMietausfall: fw("0.10", "belegt", `${q}: 10 % Leerstandsquote`),
    zielNettorendite: fw(null, "fehlt", "nicht vorgegeben – wird nicht geprüft"),
    zielDscr: fw("1.0", "geschätzt", "abgeleitet: Cashflow ≥ 0 entspricht DSCR ≥ 1,0"),
    standardEigenkapitalEinsatz: fw("0", "geschätzt", `${q}: möglichst alles fremdfinanzieren (Vollfinanzierung inkl. Nebenkosten)`),
    standardZins: fw("0.043", "geschätzt", "Stiftung Warentest 27.08.2026: Ø 4,09 % (80 % Beleihung, 10 J.); Vollfinanzierung meist teurer – Annahme 4,3 %"),
    standardTilgung: fw("0.02", "geschätzt", "Annahme"),
    standardZinsbindung: fw("10", "geschätzt", "Annahme"),
    standardMietausfall: fw("0.03", "geschätzt", "Annahme (übliches Mietausfallwagnis 2–4 %)"),
  };
}

export const profilWert = (p: FeldMap, k: string) => (p[k]?.status !== "fehlt" ? p[k]?.value ?? null : null);

export function zieleAusProfil(p: FeldMap): Ziele {
  return {
    cashflowMonat: profilWert(p, "zielCashflowMonat"),
    zielMietausfall: profilWert(p, "zielMietausfall"),
    nettomietrendite: profilWert(p, "zielNettorendite"),
    dscr: profilWert(p, "zielDscr"),
  };
}

// ---------------- Objekt

/** Startwerte für ein neues Objekt: nur Annahmen und Ableitungen, sichtbar als "geschätzt". */
export function startFelder(profil: FeldMap): FeldMap {
  const kn = recht.kaufnebenkosten_schaetzwerte;
  const p = (k: string) => profilWert(profil, k);
  const a = "Standardannahme";
  return {
    notarSatz: fw(kn.notar.satz, "geschätzt", kn.notar.quelle),
    grundbuchSatz: fw(kn.grundbuch.satz, "geschätzt", kn.grundbuch.quelle),
    maklerSatz: fw(kn.makler.satz, "geschätzt", kn.makler.quelle),
    sanierung: fw("0", "geschätzt", a),
    moebel: fw("0", "geschätzt", a),
    sonstigeKaufkosten: fw("0", "geschätzt", a),
    mietausfallQuote: fw(p("standardMietausfall") ?? "0.03", "geschätzt", "Profil: Standard-Mietausfallwagnis"),
    gebaeudeAnteil: fw("0.8", "geschätzt", "Annahme 80 % – mit BMF-Arbeitshilfe/Bodenrichtwert prüfen"),
    moebelNutzungsdauer: fw(String(recht.afa.moebel.nutzungsdauerJahre), "geschätzt", recht.afa.moebel.quelle),
    mietsteigerung: fw("0.015", "geschätzt", a),
    kostensteigerung: fw("0.02", "geschätzt", a),
    wertsteigerung: fw("0.01", "geschätzt", a),
    verkaufskosten: fw("0.05", "geschätzt", a),
    eigenkapital: fw(p("standardEigenkapitalEinsatz") ?? "0", "geschätzt", "Profil: Standard-Eigenkapitaleinsatz"),
    mietverwaltung: fw("0", "geschätzt", "Annahme: keine Mietverwaltung"),
  };
}

export function startDarlehen(profil: FeldMap): DarlehenPlain {
  return {
    name: "Bankdarlehen", typ: "bank", rest: true, betrag: null,
    sollzins: profilWert(profil, "standardZins") ?? "0.043",
    tilgung: profilWert(profil, "standardTilgung") ?? "0.02",
    zinsbindungJahre: Number(profilWert(profil, "standardZinsbindung") ?? 10),
    anschlusszins: null, sondertilgung: null, tilgungsfreiMonate: 0,
    quelle: "Profil-Standard (Annahme)", status: "geschätzt",
  };
}

export interface AnalyseKontext {
  input: AnalyseInput;
  merkmale: Merkmale;
  datenstatus: Record<string, DatenStatus>;
  ziele: Ziele;
  reserve: string;
  verhandlungsdaten: VerhandlungsDaten;
  abgeleitet: { key: string; wert: string; quelle: string }[];
  warnungen: string[];
  config: BewertungsConfig;
}

const val = (f: FeldMap, k: string) => (f[k] && f[k].status !== "fehlt" && f[k].value !== null && f[k].value !== "" ? f[k].value : null);
const num = (f: FeldMap, k: string) => { const v = val(f, k); return v === null ? null : v; };
const bool = (f: FeldMap, k: string) => { const v = val(f, k); return v === null ? null : v === "true"; };
const monatZuJahr = (v: string | null) => (v === null ? "0" : d(v).times(12).toString());

export function analyseKontext(felder: FeldMap, darlehen: DarlehenPlain[], profil: FeldMap, config: BewertungsConfig = BEWERTUNG_DEFAULT): AnalyseKontext {
  const abgeleitet: AnalyseKontext["abgeleitet"] = [];
  const warnungen: string[] = [];
  const datenstatus: Record<string, DatenStatus> = {};
  for (const k of Object.keys(FELD)) datenstatus[k] = felder[k]?.status ?? "fehlt";
  for (const k of Object.keys(datenstatus)) if (datenstatus[k] !== "fehlt" && val(felder, k) === null && FELD[k]?.typ !== "langtext") datenstatus[k] = "fehlt";

  let grest = num(felder, "grunderwerbsteuerSatz");
  if (grest === null) {
    const g = grunderwerbsteuer(val(felder, "bundesland"));
    if (g) { grest = g.satz; abgeleitet.push({ key: "grunderwerbsteuerSatz", wert: g.satz, quelle: g.quelle }); datenstatus.grunderwerbsteuerSatz = "belegt"; }
    else warnungen.push("Grunderwerbsteuer unbekannt – Bundesland fehlt. Gerechnet mit 0 %.");
  }
  let afa = num(felder, "afaSatz");
  const baujahr = val(felder, "baujahr") ? Number(val(felder, "baujahr")) : null;
  if (afa === null) {
    const a = afaSatzFuerBaujahr(baujahr);
    if (a) { afa = a.satz; abgeleitet.push({ key: "afaSatz", wert: a.satz, quelle: a.quelle }); datenstatus.afaSatz = "belegt"; }
    else { afa = "0.02"; warnungen.push("AfA-Satz: Baujahr fehlt – mit 2 % gerechnet (geschätzt)."); datenstatus.afaSatz = "geschätzt"; }
  }
  let steuersatz = num(felder, "grenzsteuersatz");
  if (steuersatz === null) {
    steuersatz = profilWert(profil, "grenzsteuersatz");
    if (steuersatz === null) { steuersatz = "0"; warnungen.push("Grenzsteuersatz fehlt – Steuer mit 0 % gerechnet."); }
    else abgeleitet.push({ key: "grenzsteuersatz", wert: steuersatz, quelle: `Profil (${profil.grenzsteuersatz?.status})` });
  }
  for (const k of ["kaufpreis", "kaltmieteIst"]) if (val(felder, k) === null) warnungen.push(`${FELD[k].label} fehlt – Ergebnis nicht aussagekräftig.`);

  // Kosten: Monatswerte → Jahr
  const nichtUml = monatZuJahr(num(felder, "hausgeldNichtUmlagefaehig"));
  const ruecklage = monatZuJahr(num(felder, "erhaltungsruecklageZufuehrung"));
  if (d(ruecklage).gt(d(nichtUml))) warnungen.push("Rücklagenzuführung ist größer als das nicht umlagefähige Hausgeld – bitte prüfen.");

  const dl: Darlehen[] = darlehen.map((x) => ({
    id: x.id, name: x.name, typ: x.typ, rest: x.rest, betrag: x.betrag, sollzins: x.sollzins, tilgung: x.tilgung,
    zinsbindungJahre: x.zinsbindungJahre, anschlusszins: x.anschlusszins, sondertilgungJahr: x.sondertilgung, tilgungsfreiMonate: x.tilgungsfreiMonate,
  }));
  datenstatus.zins = darlehen.length ? (darlehen.every((x) => x.status === "belegt") ? "belegt" : "geschätzt") : "fehlt";
  datenstatus.tilgung = datenstatus.zins;

  const sonstigeJahr = d(num(felder, "grundsteuer")).plus(d(num(felder, "versicherung"))).plus(d(num(felder, "erbbauzinsJahr"))).toString();

  const input: AnalyseInput = {
    kaufpreis: num(felder, "kaufpreis") ?? "0",
    wohnflaeche: num(felder, "wohnflaeche"),
    nebenkosten: { art: "einzeln", grunderwerbsteuerSatz: grest ?? "0", notarSatz: num(felder, "notarSatz") ?? "0", grundbuchSatz: num(felder, "grundbuchSatz") ?? "0", maklerSatz: num(felder, "maklerSatz") ?? "0" },
    sanierung: num(felder, "sanierung") ?? "0",
    moebel: num(felder, "moebel") ?? "0",
    sonstigeKaufkosten: num(felder, "sonstigeKaufkosten") ?? "0",
    eigenkapital: num(felder, "eigenkapital") ?? profilWert(profil, "standardEigenkapitalEinsatz") ?? "0",
    darlehen: dl,
    kaltmieteMonat: num(felder, "kaltmieteIst") ?? "0",
    stellplatzMonat: num(felder, "stellplatzMiete") ?? "0",
    mietausfallQuote: num(felder, "mietausfallQuote") ?? "0",
    kosten: {
      hausgeldNichtUmlagefaehigJahr: nichtUml,
      ruecklageZufuehrungJahr: ruecklage,
      ruecklageVerwendungJahr: num(felder, "ruecklageVerwendung") ?? "0",
      mietverwaltungJahr: monatZuJahr(num(felder, "mietverwaltung")),
      instandhaltungJahr: num(felder, "instandhaltungEigen") ?? "0",
      sonstigeJahr,
      umlagefaehigJahr: monatZuJahr(num(felder, "hausgeldUmlagefaehig")),
    },
    steuer: {
      gebaeudeAnteil: num(felder, "gebaeudeAnteil") ?? "0.8",
      afaSatz: afa,
      grenzsteuersatz: steuersatz,
      moebelNutzungsdauerJahre: Number(num(felder, "moebelNutzungsdauer") ?? 10),
      sonderAfaSatz: num(felder, "sonderAfaSatz") ?? undefined,
      sonderAfaJahre: num(felder, "sonderAfaJahre") ? Number(num(felder, "sonderAfaJahre")) : 0,
      anschaffungsnahGrenze: recht.anschaffungsnaheHerstellungskosten.grenze,
    },
    prognose: {
      mietsteigerung: num(felder, "mietsteigerung") ?? "0",
      kostensteigerung: num(felder, "kostensteigerung") ?? "0",
      wertsteigerung: num(felder, "wertsteigerung") ?? "0",
      verkaufskostenQuote: num(felder, "verkaufskosten") ?? "0",
      spekulationsfristJahre: recht.privatesVeraeusserungsgeschaeft.frist_jahre,
    },
    zinsModus: "monatlich",
  };
  if (!darlehen.length && d(input.kaufpreis).gt(0)) warnungen.push("Keine Darlehen angelegt – Finanzierungslücke.");

  const standort: Record<string, Note | null> = {};
  for (const k of STANDORT_KEYS) standort[FELD[k].label] = (val(felder, k) as Note | null) ?? null;
  const merkmale: Merkmale = {
    standort,
    zustand: (val(felder, "zustand") as Note | null) ?? null,
    energieKlasse: val(felder, "energieKlasse"),
    heizungBaujahr: val(felder, "heizungBaujahr") ? Number(val(felder, "heizungBaujahr")) : null,
    marktmieteMonat: num(felder, "marktmiete"),
    erbbaurecht: bool(felder, "erbbaurecht"),
    erbbaurechtRestJahre: val(felder, "erbbaurechtRestJahre") ? Number(val(felder, "erbbaurechtRestJahre")) : null,
    mietrueckstaende: bool(felder, "mietrueckstaende"),
    hochwasserRisiko: (val(felder, "hochwasserRisiko") as Merkmale["hochwasserRisiko"]) ?? null,
    sonderumlageGeplant: num(felder, "sonderumlagenGeplant"),
    denkmalschutz: bool(felder, "denkmalschutz"),
  };
  // janein-Pflichtfelder gelten nur mit "ja" als erledigt
  if (bool(felder, "protokolleGeprueft") === false) datenstatus.protokolleGeprueft = "fehlt";

  // Rechtliche Warnungen
  const ortR = ortsrecht(val(felder, "ort"));
  const mm = num(felder, "mietspiegel");
  if (ortR && (ortR as { mietpreisbremseBis?: string | null }).mietpreisbremseBis && mm && input.wohnflaeche) {
    const grenze = d(mm).times(d(input.wohnflaeche)).times("1.1");
    if (d(input.kaltmieteMonat).gt(grenze)) warnungen.push(`Mietpreisbremse in ${ortR.ort}: Bei Neuvermietung max. ca. ${grenze.toFixed(0)} € (Mietspiegel + 10 %). Ist-Miete liegt darüber.`);
  }
  if (merkmale.denkmalschutz) warnungen.push("Denkmalschutz: Denkmal-AfA (§ 7i EStG) nur für bescheinigte Modernisierungskosten – separat prüfen.");

  return {
    input, merkmale, datenstatus,
    ziele: zieleAusProfil(profil),
    reserve: profilWert(profil, "reserve") ?? "0",
    verhandlungsdaten: {
      vergleichspreisProQm: num(felder, "vergleichspreisProQm"),
      erhaltungsruecklageHoehe: num(felder, "erhaltungsruecklageHoehe"),
      heizungsart: val(felder, "heizungsart"),
      baujahr,
    },
    abgeleitet, warnungen, config,
  };
}

export function felderMitLeeren(f: FeldMap): FeldMap {
  const out: FeldMap = {};
  for (const k of Object.keys(FELD)) out[k] = f[k] ?? leer();
  return out;
}
