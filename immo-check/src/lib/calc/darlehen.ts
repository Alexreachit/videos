import { d, Decimal, ZERO, sum, cent } from "./decimal";
import type { Darlehen } from "./types";

export interface MonatsZeile {
  monat: number; // 1-basiert
  jahr: number; // 1-basiert
  darlehen: string;
  zinssatz: Decimal;
  rate: Decimal;
  zinsen: Decimal;
  tilgung: Decimal;
  sondertilgung: Decimal;
  restschuld: Decimal;
}

export interface AufgeloestesDarlehen extends Omit<Darlehen, "betrag"> {
  betrag: Decimal;
}

/**
 * Legt fest, wie hoch jedes Darlehen ist. Ein Darlehen mit `rest: true` übernimmt den
 * Finanzierungsbedarf (Gesamtkosten − Eigenkapital − andere Darlehen), mindestens 0.
 */
export function loeseDarlehen(darlehen: Darlehen[], finanzierungsbedarf: Decimal): AufgeloestesDarlehen[] {
  const fest = darlehen.filter((x) => !x.rest);
  const summeFest = sum(fest.map((x) => d(x.betrag)));
  const restAnteil = Decimal.max(ZERO, finanzierungsbedarf.minus(summeFest));
  return darlehen.map((x) => ({ ...x, betrag: x.rest ? restAnteil : d(x.betrag) }));
}

/** Monatlicher Tilgungsplan eines Annuitätendarlehens inkl. Zinsbindung, Anschlusszins, Sondertilgung, tilgungsfreier Zeit. */
export function tilgungsplan(dl: AufgeloestesDarlehen, monate = 480): MonatsZeile[] {
  const zeilen: MonatsZeile[] = [];
  let rest = dl.betrag;
  const tilgung = d(dl.tilgung);
  const zins1 = d(dl.sollzins);
  const zins2 = dl.anschlusszins === null || dl.anschlusszins === undefined || dl.anschlusszins === "" ? zins1 : d(dl.anschlusszins);
  const bindungMonate = Math.max(0, Math.round(dl.zinsbindungJahre * 12));
  const tilgungsfrei = Math.max(0, dl.tilgungsfreiMonate ?? 0);
  const sonder = d(dl.sondertilgungJahr);
  // Rate nach tilgungsfreier Zeit: anfänglicher Zins + anfängliche Tilgung auf den Ursprungsbetrag
  let rate = dl.betrag.times(zins1.plus(tilgung)).div(12);
  for (let m = 1; m <= monate && rest.gt(0); m++) {
    const neueBindung = bindungMonate > 0 && m === bindungMonate + 1;
    const zinssatz = bindungMonate > 0 && m > bindungMonate ? zins2 : zins1;
    if (neueBindung) {
      // Anschlussfinanzierung: neue Annuität auf Restschuld mit Anschlusszins und gleicher Tilgungsquote
      rate = rest.times(zins2.plus(tilgung)).div(12);
    }
    const zinsen = rest.times(zinssatz).div(12);
    let tilg: Decimal;
    let r: Decimal;
    if (m <= tilgungsfrei) {
      tilg = ZERO;
      r = zinsen;
    } else {
      tilg = Decimal.min(rest, Decimal.max(ZERO, rate.minus(zinsen)));
      r = zinsen.plus(tilg);
    }
    rest = rest.minus(tilg);
    let st = ZERO;
    if (m % 12 === 0 && sonder.gt(0) && rest.gt(0)) {
      st = Decimal.min(rest, sonder);
      rest = rest.minus(st);
    }
    zeilen.push({
      monat: m,
      jahr: Math.ceil(m / 12),
      darlehen: dl.name,
      zinssatz,
      rate: r,
      zinsen,
      tilgung: tilg,
      sondertilgung: st,
      restschuld: rest,
    });
  }
  return zeilen;
}

export interface JahresSumme {
  jahr: number;
  zinsen: Decimal;
  tilgung: Decimal;
  sondertilgung: Decimal;
  restschuld: Decimal;
}

/** Summiert die Tilgungspläne mehrerer Darlehen jahresweise. */
export function jahresSummen(darlehen: AufgeloestesDarlehen[], jahre: number): JahresSumme[] {
  const plaene = darlehen.map((x) => tilgungsplan(x, jahre * 12));
  const out: JahresSumme[] = [];
  for (let j = 1; j <= jahre; j++) {
    let zinsen = ZERO, tilgung = ZERO, sondertilgung = ZERO, restschuld = ZERO;
    plaene.forEach((plan, i) => {
      const zeilen = plan.filter((z) => z.jahr === j);
      zinsen = zinsen.plus(sum(zeilen.map((z) => z.zinsen)));
      tilgung = tilgung.plus(sum(zeilen.map((z) => z.tilgung)));
      sondertilgung = sondertilgung.plus(sum(zeilen.map((z) => z.sondertilgung)));
      const letzte = [...plan].reverse().find((z) => z.jahr <= j);
      restschuld = restschuld.plus(letzte ? letzte.restschuld : darlehen[i].betrag);
    });
    out.push({ jahr: j, zinsen, tilgung, sondertilgung, restschuld });
  }
  return out;
}

/** Vereinfachtes erstes Jahr: Zinsen und Tilgung auf die volle Anfangsschuld. */
export function vereinfachtesJahr(darlehen: AufgeloestesDarlehen[]) {
  let zinsen = ZERO, tilgung = ZERO;
  for (const x of darlehen) {
    const frei = Math.min(12, Math.max(0, x.tilgungsfreiMonate ?? 0));
    zinsen = zinsen.plus(x.betrag.times(d(x.sollzins)));
    tilgung = tilgung.plus(x.betrag.times(d(x.tilgung)).times(12 - frei).div(12));
  }
  return { zinsen, tilgung };
}

export const monatsrate = (dl: AufgeloestesDarlehen) => cent(dl.betrag.times(d(dl.sollzins).plus(d(dl.tilgung))).div(12));
