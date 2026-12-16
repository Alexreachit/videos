import { d, Decimal, ZERO, ONE } from "./decimal";
import { basisBerechnen, afaBerechnen } from "./kennzahlen";
import { jahresSummen } from "./darlehen";
import type { AnalyseInput } from "./types";

export interface PrognoseJahr {
  jahr: number;
  miete: Decimal; // effektive Miete nach Ausfall
  kosten: Decimal; // nicht umlagefähig
  noi: Decimal;
  zinsen: Decimal;
  tilgung: Decimal;
  sondertilgung: Decimal;
  restschuld: Decimal;
  afa: Decimal;
  steuerlichesErgebnis: Decimal;
  steuer: Decimal;
  cashflowVorSteuern: Decimal;
  cashflowNachSteuern: Decimal;
  wert: Decimal;
  eigenkapitalImObjekt: Decimal;
  kumCashflowNachSteuern: Decimal;
}

export function prognose(input: AnalyseInput, jahre = 30): PrognoseJahr[] {
  const b = basisBerechnen(input);
  const p = input.prognose;
  const ms = d(p.mietsteigerung), ks = d(p.kostensteigerung), ws = d(p.wertsteigerung);
  const start = p.startwert ? d(p.startwert) : b.kaufpreis;
  const dl = jahresSummen(b.darlehen, jahre);
  const k = input.kosten;
  const satz = d(input.steuer.grenzsteuersatz);
  const out: PrognoseJahr[] = [];
  let kum = ZERO;
  for (let j = 1; j <= jahre; j++) {
    const fm = ONE.plus(ms).pow(j - 1);
    const fk = ONE.plus(ks).pow(j - 1);
    const miete = b.effektiveMiete.times(fm);
    const kosten = b.nichtUmlagefaehig.times(fk);
    const noi = miete.minus(kosten);
    const { zinsen, tilgung, sondertilgung, restschuld } = dl[j - 1];
    const afa = afaBerechnen(input, j);
    const afaSumme = afa.afaGebaeude.plus(afa.afaMoebel).plus(afa.afaSonder);
    const wk = kosten
      .minus(d(k.ruecklageZufuehrungJahr).times(fk))
      .plus(d(k.ruecklageVerwendungJahr).times(fk))
      .plus(afa.sofortErhaltungsaufwand);
    const steuerlichesErgebnis = miete.minus(wk).minus(zinsen).minus(afaSumme);
    const steuer = steuerlichesErgebnis.times(satz);
    const cashflowVorSteuern = noi.minus(zinsen).minus(tilgung);
    const cashflowNachSteuern = cashflowVorSteuern.minus(steuer);
    kum = kum.plus(cashflowNachSteuern).minus(sondertilgung);
    const wert = start.times(ONE.plus(ws).pow(j));
    out.push({
      jahr: j, miete, kosten, noi, zinsen, tilgung, sondertilgung, restschuld, afa: afaSumme,
      steuerlichesErgebnis, steuer, cashflowVorSteuern, cashflowNachSteuern, wert,
      eigenkapitalImObjekt: wert.minus(restschuld), kumCashflowNachSteuern: kum,
    });
  }
  return out;
}

export interface VerkaufsErgebnis {
  jahre: number;
  verkaufspreis: Decimal;
  verkaufskosten: Decimal;
  restschuld: Decimal;
  gewinnSteuerlich: Decimal;
  steuerVerkauf: Decimal;
  steuerfrei: boolean;
  nettoErloes: Decimal;
  summeCashflows: Decimal;
  vermoegenszuwachs: Decimal;
  irr: Decimal | null;
  irrHinweis?: string;
  zahlungsreihe: Decimal[];
}

/** Interner Zinsfuß per Bisektion auf den Kapitalwert. Gibt null zurück, wenn kein Vorzeichenwechsel existiert. */
export function irr(cfs: Decimal[]): Decimal | null {
  const npv = (r: Decimal) => cfs.reduce((acc, cf, t) => acc.plus(cf.div(ONE.plus(r).pow(t))), ZERO);
  let lo = d("-0.99"), hi = d("10");
  let flo = npv(lo), fhi = npv(hi);
  if (flo.isZero()) return lo;
  if (flo.times(fhi).gt(0)) return null;
  for (let i = 0; i < 200; i++) {
    const mid = lo.plus(hi).div(2);
    const fm = npv(mid);
    if (fm.abs().lt("1e-9")) return mid;
    if (flo.times(fm).lt(0)) { hi = mid; fhi = fm; } else { lo = mid; flo = fm; }
  }
  return lo.plus(hi).div(2);
}

export function verkauf(input: AnalyseInput, jahre: number, prog?: PrognoseJahr[]): VerkaufsErgebnis {
  const pr = prog && prog.length >= jahre ? prog : prognose(input, jahre);
  const b = basisBerechnen(input);
  const j = pr[jahre - 1];
  const verkaufspreis = j.wert;
  const verkaufskosten = verkaufspreis.times(d(input.prognose.verkaufskostenQuote));
  const frist = input.prognose.spekulationsfristJahre ?? 10;
  const steuerfrei = jahre >= frist;
  // Anschaffungskosten (steuerlich) minus kumulierte AfA = Restbuchwert
  const afa1 = afaBerechnen(input, 1);
  const akSteuer = afa1.ak.plus(afa1.anschaffungsnah ? b.sanierung : ZERO).plus(b.moebel);
  const kumAfa = pr.slice(0, jahre).reduce((a, x) => a.plus(x.afa), ZERO);
  const gewinnSteuerlich = verkaufspreis.minus(verkaufskosten).minus(akSteuer.minus(kumAfa));
  const steuerVerkauf = steuerfrei ? ZERO : Decimal.max(ZERO, gewinnSteuerlich).times(d(input.steuer.grenzsteuersatz));
  const nettoErloes = verkaufspreis.minus(verkaufskosten).minus(j.restschuld).minus(steuerVerkauf);
  const reihe: Decimal[] = [b.eigenkapital.neg()];
  for (let t = 1; t <= jahre; t++) {
    const x = pr[t - 1];
    let cf = x.cashflowNachSteuern.minus(x.sondertilgung);
    if (t === jahre) cf = cf.plus(nettoErloes);
    reihe.push(cf);
  }
  const summeCashflows = pr.slice(0, jahre).reduce((a, x) => a.plus(x.cashflowNachSteuern).minus(x.sondertilgung), ZERO);
  const vermoegenszuwachs = summeCashflows.plus(nettoErloes).minus(b.eigenkapital);
  let r: Decimal | null = null;
  let irrHinweis: string | undefined;
  if (b.eigenkapital.lte(0)) {
    irrHinweis = "Kein Eigenkapital eingesetzt – IRR nicht aussagekräftig; siehe Vermögenszuwachs.";
  } else {
    r = irr(reihe);
    if (r === null) irrHinweis = "Kein IRR bestimmbar (Zahlungsreihe ohne Vorzeichenwechsel).";
  }
  return {
    jahre, verkaufspreis, verkaufskosten, restschuld: j.restschuld, gewinnSteuerlich, steuerVerkauf, steuerfrei,
    nettoErloes, summeCashflows, vermoegenszuwachs, irr: r, irrHinweis, zahlungsreihe: reihe,
  };
}
