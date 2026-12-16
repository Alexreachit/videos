import { d, Decimal, lin, div } from "./decimal";
import { basisBerechnen } from "./kennzahlen";
import { maxKaufpreise, mitZielMietausfall, type Ziele, type MaxPreise } from "./ziele";
import { stresstest, SZENARIEN } from "./stress";
import { prognose } from "./prognose";
import type { AnalyseInput, DatenStatus } from "./types";
import { fmtEuro, fmtPct, fmtNum } from "../format";

export type Note = "sehr gut" | "gut" | "mittel" | "schlecht" | "sehr schlecht";
const NOTE_PUNKTE: Record<Note, number> = { "sehr gut": 100, gut: 75, mittel: 50, schlecht: 25, "sehr schlecht": 0 };
export const NOTEN: Note[] = ["sehr gut", "gut", "mittel", "schlecht", "sehr schlecht"];
const ENERGIE: Record<string, number> = { "A+": 100, A: 95, B: 85, C: 70, D: 55, E: 40, F: 25, G: 10, H: 0 };

export interface Gewichte {
  cashflowRendite: number; standort: number; zustandEnergie: number; finanzierungsrisiko: number; mietpotenzial: number; datenqualitaet: number;
}

export interface BewertungsConfig {
  gewichte: Gewichte;
  gruen: { minScore: number; stressReserveMonateMin: number; stressDscrMin: string };
  gelb: { maxPreisabschlag: string };
  ko: { dscrUnter: string; erbbaurechtRestlaufzeitUnterJahre: number; sonderumlageUeberReserve: boolean; mietrueckstaende: boolean; hochwasserHoch: boolean; beleihungUeber: string };
  pflichtfelder: string[];
}

export interface Merkmale {
  standort?: Record<string, Note | null | undefined>;
  zustand?: Note | null;
  energieKlasse?: string | null;
  heizungBaujahr?: number | null;
  marktmieteMonat?: Decimal.Value | null;
  erbbaurecht?: boolean | null;
  erbbaurechtRestJahre?: number | null;
  mietrueckstaende?: boolean | null;
  hochwasserRisiko?: "gering" | "mittel" | "hoch" | null;
  sonderumlageGeplant?: Decimal.Value | null;
  denkmalschutz?: boolean | null;
}

export interface BewertungInput {
  input: AnalyseInput;
  ziele: Ziele;
  reserve: Decimal.Value;
  config: BewertungsConfig;
  merkmale: Merkmale;
  /** Status je Feldschlüssel; fehlt ein Pflichtfeld hier oder steht auf 'fehlt', gilt es als fehlend */
  datenstatus: Record<string, DatenStatus | undefined>;
  heute?: Date;
}

export interface Teilscore { key: keyof Gewichte; label: string; punkte: number; gewicht: number; hinweise: string[] }
export type Ampel = "gruen" | "gelb" | "rot";

export interface Bewertung {
  score: number;
  teilscores: Teilscore[];
  ampel: Ampel;
  begruendung: string[];
  ko: string[];
  fehlendePflichtfelder: string[];
  geschaetztePflichtfelder: string[];
  zieleErfuellt: boolean;
  zielDetails: { label: string; ist: string; ziel: string; ok: boolean }[];
  stressTragbar: boolean;
  maxPreise: MaxPreise;
  zielpreis: Decimal | null;
}

const avg = (xs: (number | null)[], fallback = 50) => {
  const v = xs.filter((x): x is number => x !== null);
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : fallback;
};

export function bewerten(bi: BewertungInput): Bewertung {
  const { input, ziele, config, merkmale: m } = bi;
  const heute = bi.heute ?? new Date();
  const b = basisBerechnen(input);
  const bz = basisBerechnen(mitZielMietausfall(input, ziele));
  // Bei tilgungsfreien Anlaufzeiten zählt das schwächste der ersten 3 Jahre (ohne Miet-/Kostensteigerung)
  let cfJahrZiel = bz.cashflowVorSteuern;
  const tilgungsfrei = input.darlehen.some((x) => (x.tilgungsfreiMonate ?? 0) > 0);
  if (tilgungsfrei) {
    const zi = mitZielMietausfall(input, ziele);
    const pr = prognose({ ...zi, prognose: { ...zi.prognose, mietsteigerung: 0, kostensteigerung: 0 } }, 3);
    for (const j of pr) if (j.cashflowVorSteuern.lt(cfJahrZiel)) cfJahrZiel = j.cashflowVorSteuern;
  }
  const cfMonatZiel = cfJahrZiel.div(12);
  const nettoRendite = div(b.noi, b.gesamtkosten);
  const dscrZiel = div(bz.noi, bz.kapitaldienst);
  const ltv = div(b.darlehenSumme, b.kaufpreis);
  const pess = stresstest(input, SZENARIEN.find((s) => s.key === "pessimistisch")!.p, bi.reserve);

  // --- Teilscores
  const t: Teilscore[] = [];
  const g = config.gewichte;
  {
    const h: string[] = [];
    const cf = lin(cfMonatZiel, -150, 100);
    const rd = lin(nettoRendite, "0.02", "0.06");
    const ds = lin(dscrZiel, "0.8", "1.3");
    h.push(`Cashflow/Monat bei Ziel-Leerstand: ${fmtEuro(cfMonatZiel)}`, `Nettomietrendite: ${fmtPct(nettoRendite)}`, `DSCR: ${fmtNum(dscrZiel)}`);
    t.push({ key: "cashflowRendite", label: "Cashflow/Rendite", punkte: avg([cf, rd, ds]), gewicht: g.cashflowRendite, hinweise: h });
  }
  {
    const werte = Object.entries(m.standort ?? {});
    const bekannt = werte.filter(([, v]) => v);
    const h = bekannt.length ? bekannt.map(([k, v]) => `${k}: ${v}`) : ["keine Standortdaten – neutral 50 Punkte"];
    t.push({ key: "standort", label: "Standort", punkte: avg(bekannt.map(([, v]) => NOTE_PUNKTE[v as Note])), gewicht: g.standort, hinweise: h });
  }
  {
    const h: string[] = [];
    const e = m.energieKlasse ? ENERGIE[m.energieKlasse.toUpperCase()] ?? null : null;
    const z = m.zustand ? NOTE_PUNKTE[m.zustand] : null;
    const alter = m.heizungBaujahr ? heute.getFullYear() - m.heizungBaujahr : null;
    const hz = alter === null ? null : lin(d(alter), 30, 5);
    if (m.energieKlasse) h.push(`Energieklasse ${m.energieKlasse}`); else h.push("Energieklasse fehlt");
    if (m.zustand) h.push(`Zustand ${m.zustand}`);
    if (alter !== null) h.push(`Heizung ${alter} Jahre alt`);
    t.push({ key: "zustandEnergie", label: "Zustand/Energie", punkte: avg([e, z, hz]), gewicht: g.zustandEnergie, hinweise: h });
  }
  {
    const bindung = Math.min(...b.darlehen.filter((x) => x.betrag.gt(0)).map((x) => x.zinsbindungJahre));
    const l = lin(ltv, "1.2", "0.7");
    const zb = Number.isFinite(bindung) ? lin(d(bindung), 5, 15) : null;
    const rs = pess.reserveMonate === null ? 100 : lin(pess.reserveMonate, 0, 24);
    t.push({ key: "finanzierungsrisiko", label: "Finanzierungsrisiko", punkte: avg([l, zb, rs]), gewicht: g.finanzierungsrisiko,
      hinweise: [`Beleihungsauslauf ${fmtPct(ltv)}`, Number.isFinite(bindung) ? `kürzeste Zinsbindung ${bindung} Jahre` : "keine Darlehen",
        `Reserve im pessimistischen Szenario: ${pess.reserveMonate === null ? "reicht dauerhaft" : `${fmtNum(pess.reserveMonate, 1)} Monate`}`] });
  }
  {
    const mm = m.marktmieteMonat ? d(m.marktmieteMonat) : null;
    const ratio = mm ? div(mm, d(input.kaltmieteMonat)) : null;
    t.push({ key: "mietpotenzial", label: "Mietpotenzial", punkte: ratio ? lin(ratio, "0.9", "1.2")! : 50, gewicht: g.mietpotenzial,
      hinweise: ratio ? [`Marktmiete/Ist-Miete = ${fmtNum(ratio)}`] : ["Marktmiete fehlt – neutral 50 Punkte"] });
  }
  const fehlend = config.pflichtfelder.filter((f) => !bi.datenstatus[f] || bi.datenstatus[f] === "fehlt");
  const geschaetzt = config.pflichtfelder.filter((f) => bi.datenstatus[f] === "geschätzt");
  {
    const n = config.pflichtfelder.length || 1;
    const punkte = ((n - fehlend.length - geschaetzt.length * 0.5) / n) * 100;
    t.push({ key: "datenqualitaet", label: "Datenqualität", punkte: Math.max(0, punkte), gewicht: g.datenqualitaet,
      hinweise: [`${fehlend.length} Pflichtfelder fehlen, ${geschaetzt.length} geschätzt`] });
  }
  const summeGewichte = t.reduce((a, x) => a + x.gewicht, 0) || 1;
  const score = Math.round(t.reduce((a, x) => a + x.punkte * x.gewicht, 0) / summeGewichte);

  // --- Ziele
  const zielDetails: Bewertung["zielDetails"] = [];
  if (ziele.cashflowMonat !== null && ziele.cashflowMonat !== undefined) {
    zielDetails.push({ label: `Cashflow vor Steuern/Monat bei ${fmtPct(d(mitZielMietausfall(input, ziele).mietausfallQuote), 0)} Leerstand${tilgungsfrei ? " (schwächstes Jahr 1–3)" : ""}`,
      ist: fmtEuro(cfMonatZiel), ziel: `≥ ${fmtEuro(ziele.cashflowMonat)}`, ok: cfMonatZiel.gte(d(ziele.cashflowMonat)) });
  }
  if (ziele.nettomietrendite !== null && ziele.nettomietrendite !== undefined) {
    zielDetails.push({ label: "Nettomietrendite", ist: fmtPct(nettoRendite), ziel: `≥ ${fmtPct(ziele.nettomietrendite)}`, ok: !!nettoRendite && nettoRendite.gte(d(ziele.nettomietrendite)) });
  }
  if (ziele.dscr !== null && ziele.dscr !== undefined) {
    zielDetails.push({ label: "DSCR (bei Ziel-Leerstand)", ist: fmtNum(dscrZiel), ziel: `≥ ${fmtNum(ziele.dscr)}`, ok: dscrZiel === null || dscrZiel.gte(d(ziele.dscr)) });
  }
  const zieleErfuellt = zielDetails.every((z) => z.ok);

  // --- K.-o.
  const ko: string[] = [];
  const dscrBasis = div(b.noi, b.kapitaldienst);
  if (dscrBasis && dscrBasis.lt(d(config.ko.dscrUnter))) ko.push(`DSCR ${fmtNum(dscrBasis)} unter ${fmtNum(config.ko.dscrUnter)}`);
  if (m.erbbaurecht && m.erbbaurechtRestJahre !== null && m.erbbaurechtRestJahre !== undefined && m.erbbaurechtRestJahre < config.ko.erbbaurechtRestlaufzeitUnterJahre)
    ko.push(`Erbbaurecht mit nur ${m.erbbaurechtRestJahre} Jahren Restlaufzeit`);
  if (config.ko.sonderumlageUeberReserve && m.sonderumlageGeplant && d(m.sonderumlageGeplant).gt(d(bi.reserve)))
    ko.push(`Geplante Sonderumlage ${fmtEuro(m.sonderumlageGeplant)} übersteigt die Reserve ${fmtEuro(bi.reserve)}`);
  if (config.ko.mietrueckstaende && m.mietrueckstaende) ko.push("Mietrückstände des Bestandsmieters");
  if (config.ko.hochwasserHoch && m.hochwasserRisiko === "hoch") ko.push("Hohes Hochwasserrisiko");
  if (ltv && ltv.gt(d(config.ko.beleihungUeber))) ko.push(`Beleihungsauslauf ${fmtPct(ltv)} über ${fmtPct(config.ko.beleihungUeber)}`);
  if (b.finanzierungsluecke.gt(1)) ko.push(`Finanzierungslücke ${fmtEuro(b.finanzierungsluecke)} – Darlehen + Eigenkapital decken die Gesamtkosten nicht`);

  // --- Stress
  const stressTragbar = !pess.reserveReichtNicht
    && (pess.reserveMonate === null || pess.reserveMonate.gte(config.gruen.stressReserveMonateMin))
    && (pess.dscr === null || pess.dscr.gte(d(config.gruen.stressDscrMin)));

  const maxPreise = maxKaufpreise(input, ziele);
  const zielpreis = maxPreise.zielpreis;

  // --- Ampel
  const begruendung: string[] = [];
  let ampel: Ampel;
  if (ko.length) {
    ampel = "rot";
    begruendung.push("K.-o.-Kriterium erfüllt – schlägt jeden Score.");
  } else if (zieleErfuellt && stressTragbar && !fehlend.length && score >= config.gruen.minScore) {
    ampel = "gruen";
    begruendung.push("Alle Mindestziele erfüllt, pessimistischer Stresstest tragbar, Pflichtdaten vollständig.");
  } else {
    const verhandelbar = zielpreis !== null && zielpreis.gte(b.kaufpreis.times(d(1).minus(d(config.gelb.maxPreisabschlag))));
    if (zieleErfuellt || verhandelbar) {
      ampel = "gelb";
      if (!zieleErfuellt && zielpreis) begruendung.push(`Ziele nur mit Preisverhandlung erreichbar: Zielpreis ${fmtEuro(zielpreis, 0)} (−${fmtPct(d(1).minus(zielpreis.div(b.kaufpreis)), 1)}).`);
      if (fehlend.length) begruendung.push(`Pflichtdaten fehlen (${fehlend.length}) – Grün ist erst mit vollständigen Daten möglich.`);
      if (!stressTragbar) begruendung.push(`Pessimistischer Stresstest nicht sicher tragbar (${pess.reserveReichtNicht ? "Reserve reicht nicht für die Einmalbelastung" : `DSCR ${fmtNum(pess.dscr)}, Ziel ≥ ${fmtNum(config.gruen.stressDscrMin)}; Reserve ${pess.reserveMonate === null ? "dauerhaft" : `${fmtNum(pess.reserveMonate, 0)} Monate`}, Ziel ≥ ${config.gruen.stressReserveMonateMin}`}).`);
      if (zieleErfuellt && score < config.gruen.minScore) begruendung.push(`Score ${score} unter ${config.gruen.minScore}.`);
    } else {
      ampel = "rot";
      begruendung.push(zielpreis ? `Ziele verfehlt; nötiger Preisabschlag über ${fmtPct(config.gelb.maxPreisabschlag, 0)} (Zielpreis ${fmtEuro(zielpreis, 0)}).` : "Ziele auch zu sehr niedrigem Preis nicht erreichbar.");
    }
  }
  for (const z of zielDetails) if (!z.ok) begruendung.push(`${z.label}: ${z.ist} (Ziel ${z.ziel})`);

  return { score, teilscores: t, ampel, begruendung, ko, fehlendePflichtfelder: fehlend, geschaetztePflichtfelder: geschaetzt,
    zieleErfuellt, zielDetails, stressTragbar, maxPreise, zielpreis };
}
