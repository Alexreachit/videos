import Decimal from "decimal.js";

Decimal.set({ precision: 40, rounding: Decimal.ROUND_HALF_UP });

export { Decimal };
export type Num = Decimal.Value;
export const d = (x: Num | null | undefined): Decimal => new Decimal(x ?? 0);
export const ZERO = new Decimal(0);
export const ONE = new Decimal(1);
export const sum = (xs: Decimal[]): Decimal => xs.reduce((a, b) => a.plus(b), ZERO);
export const max = (a: Decimal, b: Decimal) => (a.gt(b) ? a : b);
export const min = (a: Decimal, b: Decimal) => (a.lt(b) ? a : b);
/** Geldrundung auf Cent (kaufmännisch). */
export const cent = (x: Decimal) => x.toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
/** Division mit null-Schutz: liefert null, wenn der Nenner 0 ist. */
export const div = (a: Decimal, b: Decimal): Decimal | null => (b.isZero() ? null : a.div(b));
/** lineare Interpolation auf 0..100, x0 -> 0 Punkte, x1 -> 100 Punkte (auch fallend). */
export function lin(x: Decimal | null, x0: Num, x1: Num): number | null {
  if (x === null) return null;
  const a = d(x0), b = d(x1);
  const t = x.minus(a).div(b.minus(a));
  return Math.max(0, Math.min(100, t.times(100).toNumber()));
}
