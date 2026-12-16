import Decimal from "decimal.js";

type V = Decimal.Value | null | undefined;
const toNum = (v: V) => (v === null || v === undefined || v === "" ? null : new Decimal(v as Decimal.Value));

const grp = (s: string) => s.replace(/\B(?=(\d{3})+(?!\d))/g, ".");

/** Deutsche Zahl mit fester Nachkommastellenzahl, ohne Float-Umweg: 1234.5 -> "1.234,50". */
export function fmtNum(v: V, stellen = 2): string {
  const x = toNum(v);
  if (x === null || !x.isFinite()) return "–";
  const fixed = x.toFixed(stellen, Decimal.ROUND_HALF_UP);
  const neg = fixed.startsWith("-");
  const [ganz, nach] = (neg ? fixed.slice(1) : fixed).split(".");
  const out = grp(ganz) + (nach ? "," + nach : "");
  return (neg && !/^[0,.]+$/.test(out) ? "−" : "") + out;
}

export const fmtEuro = (v: V, stellen = 2) => (toNum(v) === null ? "–" : `${fmtNum(v, stellen)} €`);
export const fmtPct = (v: V, stellen = 2) => {
  const x = toNum(v);
  return x === null ? "–" : `${fmtNum(x.times(100), stellen)} %`;
};
export const fmtFaktor = (v: V) => fmtNum(v, 2);

/** Parst deutsche Eingaben wie "1.234,56", "1234,56", "1234.56", "150.000 €", "4 %". Gibt String für Decimal zurück. */
export function parseDe(input: string | null | undefined): string | null {
  if (input === null || input === undefined) return null;
  let s = String(input).trim().replace(/[€%\s ]/g, "").replace(/−/g, "-");
  if (s === "" || s === "-") return null;
  const hatKomma = s.includes(",");
  const punkte = (s.match(/\./g) || []).length;
  if (hatKomma) s = s.replace(/\./g, "").replace(",", ".");
  else if (punkte > 1 || /^-?[1-9]\d{0,2}\.\d{3}$/.test(s)) s = s.replace(/\./g, "");
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
  return s;
}

/** Prüft gespeicherte Dezimalwerte (Maschinenformat "1234.56"), ohne deutsche Tausenderlogik. */
export const istDezimal = (s: string) => /^-?\d+(\.\d+)?$/.test(s);
