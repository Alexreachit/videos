import { d, Decimal, ZERO, ONE, div } from "./decimal";
import { basisBerechnen } from "./kennzahlen";
import type { AnalyseInput } from "./types";

export interface Ziele {
  /** Mindest-Cashflow vor Steuern pro Monat in € */
  cashflowMonat?: Decimal.Value | null;
  /** Mietausfall, mit dem das Cashflow-Ziel geprüft wird (z. B. 0,10 = 10 % Leerstand) */
  zielMietausfall?: Decimal.Value | null;
  nettomietrendite?: Decimal.Value | null;
  dscr?: Decimal.Value | null;
}

/** Input mit Ziel-Mietausfall (der höhere von Objekt- und Zielwert). */
export function mitZielMietausfall(input: AnalyseInput, ziele: Ziele): AnalyseInput {
  if (ziele.zielMietausfall === null || ziele.zielMietausfall === undefined) return input;
  const q = Decimal.max(d(input.mietausfallQuote), d(ziele.zielMietausfall));
  return { ...input, mietausfallQuote: q.toString() };
}

/** Input mit anderem Kaufpreis; Eigenkapital bleibt gleich, die Restfinanzierung passt sich an. */
export function mitKaufpreis(input: AnalyseInput, kaufpreis: Decimal): AnalyseInput {
  const hatRest = input.darlehen.some((x) => x.rest);
  const darlehen = hatRest || input.darlehen.length === 0
    ? input.darlehen
    : input.darlehen.map((x, i) => (i === 0 ? { ...x, rest: true } : x));
  return { ...input, kaufpreis: kaufpreis.toString(), darlehen };
}

/** Sucht per Bisektion den höchsten Kaufpreis, bei dem `ok` noch erfüllt ist (ok muss monoton fallen). */
export function maxKaufpreisFuer(input: AnalyseInput, ok: (x: AnalyseInput) => boolean): Decimal | null {
  let lo = ZERO;
  let hi = Decimal.max(d(input.kaufpreis).times(3), d(1_000_000));
  if (!ok(mitKaufpreis(input, lo))) return null;
  if (ok(mitKaufpreis(input, hi))) return hi;
  for (let i = 0; i < 80 && hi.minus(lo).gt("0.001"); i++) {
    const mid = lo.plus(hi).div(2);
    if (ok(mitKaufpreis(input, mid))) lo = mid; else hi = mid;
  }
  return lo.toDecimalPlaces(2, Decimal.ROUND_DOWN);
}

export interface MaxPreise {
  cashflow: Decimal | null;
  nettomietrendite: Decimal | null;
  dscr: Decimal | null;
  /** strengster Wert = Zielpreis */
  zielpreis: Decimal | null;
}

export function maxKaufpreise(input: AnalyseInput, ziele: Ziele): MaxPreise {
  const zi = mitZielMietausfall(input, ziele);
  const cashflow = ziele.cashflowMonat === null || ziele.cashflowMonat === undefined ? null
    : maxKaufpreisFuer(zi, (x) => basisBerechnen(x).cashflowVorSteuern.gte(d(ziele.cashflowMonat).times(12)));
  const nettomietrendite = ziele.nettomietrendite === null || ziele.nettomietrendite === undefined ? null
    : maxKaufpreisFuer(input, (x) => { const b = basisBerechnen(x); return b.noi.gte(b.gesamtkosten.times(d(ziele.nettomietrendite))); });
  const dscr = ziele.dscr === null || ziele.dscr === undefined ? null
    : maxKaufpreisFuer(zi, (x) => { const b = basisBerechnen(x); return b.kapitaldienst.isZero() || b.noi.gte(b.kapitaldienst.times(d(ziele.dscr))); });
  const werte = [cashflow, nettomietrendite, dscr].filter((x): x is Decimal => x !== null);
  const zielpreis = werte.length ? werte.reduce((a, b) => (a.lt(b) ? a : b)) : null;
  return { cashflow, nettomietrendite, dscr, zielpreis };
}

/** Kaltmiete pro Monat, bei der der Cashflow vor Steuern genau `zielJahr` erreicht (analytisch). */
export function breakEvenMiete(input: AnalyseInput, zielJahr: Decimal.Value = 0): Decimal | null {
  const b = basisBerechnen(input);
  const q = d(input.mietausfallQuote);
  const nenner = ONE.minus(q).times(12);
  const bedarf = b.nichtUmlagefaehig.plus(b.kapitaldienst).plus(d(zielJahr));
  const m = div(bedarf, nenner);
  return m === null ? null : m.minus(d(input.stellplatzMonat));
}
