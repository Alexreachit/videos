import { d, Decimal, ZERO, div } from "./decimal";
import { basisBerechnen } from "./kennzahlen";
import { jahresSummen } from "./darlehen";
import type { AnalyseInput } from "./types";

export interface StressParameter {
  /** Aufschlag auf den Anschlusszins in Prozentpunkten als Dezimalzahl (0,02 = +2 PP) */
  anschlusszinsDelta: Decimal.Value;
  /** Leerstand in Monaten (einmalig im betrachteten Jahr) */
  leerstandMonate: number;
  /** Mietänderung (−0,10 = −10 %) */
  mieteDelta: Decimal.Value;
  /** einmalige Sonderumlage/Reparatur in € */
  einmalkosten: Decimal.Value;
  /** Wertänderung der Immobilie (−0,20 = −20 %) */
  wertDelta: Decimal.Value;
  /** Kostenänderung der nicht umlagefähigen Kosten (0,10 = +10 %) */
  kostenDelta?: Decimal.Value;
}

export const KEIN_STRESS: StressParameter = { anschlusszinsDelta: 0, leerstandMonate: 0, mieteDelta: 0, einmalkosten: 0, wertDelta: 0, kostenDelta: 0 };

export const SZENARIEN: { key: string; label: string; p: StressParameter }[] = [
  { key: "optimistisch", label: "Optimistisch", p: { anschlusszinsDelta: "-0.005", leerstandMonate: 0, mieteDelta: "0.05", einmalkosten: 0, wertDelta: "0.10", kostenDelta: 0 } },
  { key: "realistisch", label: "Realistisch", p: { anschlusszinsDelta: "0.01", leerstandMonate: 1, mieteDelta: 0, einmalkosten: 0, wertDelta: 0, kostenDelta: "0.05" } },
  { key: "pessimistisch", label: "Pessimistisch", p: { anschlusszinsDelta: "0.02", leerstandMonate: 3, mieteDelta: "-0.10", einmalkosten: 10000, wertDelta: "-0.20", kostenDelta: "0.10" } },
];

export const EINZELTESTS: { key: string; label: string; p: Partial<StressParameter> }[] = [
  { key: "zins2", label: "Anschlusszins +2 PP", p: { anschlusszinsDelta: "0.02" } },
  { key: "zins4", label: "Anschlusszins +4 PP", p: { anschlusszinsDelta: "0.04" } },
  { key: "leer3", label: "3 Monate Leerstand", p: { leerstandMonate: 3 } },
  { key: "leer6", label: "6 Monate Leerstand", p: { leerstandMonate: 6 } },
  { key: "miete10", label: "Miete −10 %", p: { mieteDelta: "-0.10" } },
  { key: "sonder10k", label: "Sonderumlage/Reparatur 10.000 €", p: { einmalkosten: 10000 } },
  { key: "wert20", label: "Wertverlust −20 %", p: { wertDelta: "-0.20" } },
];

export interface StressErgebnis {
  /** laufender Cashflow vor Steuern pro Jahr im ungünstigsten betrachteten Jahr (ohne Einmaleffekte) */
  cashflowJahr: Decimal;
  cashflowMonat: Decimal;
  /** Cashflow im Stressjahr inkl. Einmaleffekte (Leerstand, Sonderumlage) */
  cashflowStressjahr: Decimal;
  dscr: Decimal | null;
  /** Jahr, auf das sich der Zinsstress bezieht (erstes Jahr nach Zinsbindung), sonst 1 */
  bezugsjahr: number;
  einmalbelastung: Decimal;
  /** Monate, die die Reserve reicht; null = unbegrenzt (kein laufendes Defizit) */
  reserveMonate: Decimal | null;
  reserveReichtNicht: boolean;
  wertNachStress: Decimal;
  beleihungsauslaufNachStress: Decimal | null;
}

/**
 * Stresstest. Leerstand und Sonderumlage wirken einmalig; Miet-/Kostenänderung und Zinsaufschlag laufend.
 * Zinsstress wird im ersten Jahr nach Ablauf der (kürzesten) Zinsbindung gemessen.
 */
export function stresstest(input: AnalyseInput, p: StressParameter, reserve: Decimal.Value): StressErgebnis {
  const mf = d(1).plus(d(p.mieteDelta));
  const kf = d(1).plus(d(p.kostenDelta ?? 0));
  const gestresst: AnalyseInput = {
    ...input,
    kaltmieteMonat: d(input.kaltmieteMonat).times(mf).toString(),
    stellplatzMonat: d(input.stellplatzMonat).times(mf).toString(),
    kosten: {
      ...input.kosten,
      hausgeldNichtUmlagefaehigJahr: d(input.kosten.hausgeldNichtUmlagefaehigJahr).times(kf).toString(),
      mietverwaltungJahr: d(input.kosten.mietverwaltungJahr).times(kf).toString(),
      instandhaltungJahr: d(input.kosten.instandhaltungJahr).times(kf).toString(),
      sonstigeJahr: d(input.kosten.sonstigeJahr).times(kf).toString(),
    },
    darlehen: input.darlehen.map((x) => ({ ...x, anschlusszins: d(x.anschlusszins === null || x.anschlusszins === undefined || x.anschlusszins === "" ? x.sollzins : x.anschlusszins).plus(d(p.anschlusszinsDelta)).toString() })),
  };
  const b = basisBerechnen(gestresst);
  let noi = b.noi;
  let kapitaldienst = b.kapitaldienst;
  let bezugsjahr = 1;
  if (!d(p.anschlusszinsDelta).isZero() && b.darlehen.length) {
    const bindung = Math.min(...b.darlehen.filter((x) => x.betrag.gt(0)).map((x) => x.zinsbindungJahre || 0).filter((x) => x > 0));
    if (Number.isFinite(bindung)) {
      bezugsjahr = bindung + 1;
      const j = jahresSummen(b.darlehen, bezugsjahr)[bezugsjahr - 1];
      kapitaldienst = j.zinsen.plus(j.tilgung);
      noi = b.noi; // NOI bewusst ohne Mietsteigerung (konservativ)
    }
  }
  const cashflowJahr = noi.minus(kapitaldienst);
  // Leerstand: Miete fällt aus, umlagefähige Kosten trägt der Eigentümer. Ersetzt die pauschale Ausfallquote in diesem Jahr.
  const monatsmiete = d(gestresst.kaltmieteMonat).plus(d(gestresst.stellplatzMonat));
  const leerstandVerlust = p.leerstandMonate > 0
    ? monatsmiete.times(p.leerstandMonate).plus(d(input.kosten.umlagefaehigJahr).div(12).times(p.leerstandMonate)).minus(b.mietausfall)
    : ZERO;
  const einmalbelastung = Decimal.max(ZERO, leerstandVerlust).plus(d(p.einmalkosten));
  const cashflowStressjahr = cashflowJahr.minus(einmalbelastung);
  const res = d(reserve);
  const restReserve = res.minus(einmalbelastung);
  const reserveReichtNicht = restReserve.lt(0);
  let reserveMonate: Decimal | null;
  if (reserveReichtNicht) reserveMonate = ZERO;
  else if (cashflowJahr.gte(0)) reserveMonate = null;
  else reserveMonate = restReserve.div(cashflowJahr.neg().div(12));
  const wertNachStress = b.kaufpreis.times(d(1).plus(d(p.wertDelta)));
  return {
    cashflowJahr, cashflowMonat: cashflowJahr.div(12), cashflowStressjahr,
    dscr: div(noi, kapitaldienst), bezugsjahr, einmalbelastung, reserveMonate, reserveReichtNicht,
    wertNachStress, beleihungsauslaufNachStress: div(b.darlehenSumme, wertNachStress),
  };
}

export function stresstestEinzeln(input: AnalyseInput, reserve: Decimal.Value) {
  return EINZELTESTS.map((t) => ({ ...t, ergebnis: stresstest(input, { ...KEIN_STRESS, ...t.p }, reserve) }));
}
export function stresstestSzenarien(input: AnalyseInput, reserve: Decimal.Value) {
  return SZENARIEN.map((s) => ({ ...s, ergebnis: stresstest(input, s.p, reserve) }));
}
