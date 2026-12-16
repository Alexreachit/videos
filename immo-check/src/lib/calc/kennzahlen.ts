import { d, Decimal, ZERO, ONE, sum, div } from "./decimal";
import { loeseDarlehen, jahresSummen, vereinfachtesJahr, type AufgeloestesDarlehen } from "./darlehen";
import type { AnalyseInput, Kennzahl, TraceWert } from "./types";
import { fmtEuro, fmtPct, fmtNum } from "../format";

export interface Basis {
  kaufpreis: Decimal;
  nebenkosten: Decimal;
  nebenkostenPosten: { label: string; betrag: Decimal; satz?: Decimal }[];
  sanierung: Decimal;
  moebel: Decimal;
  sonstigeKaufkosten: Decimal;
  gesamtkosten: Decimal;
  eigenkapital: Decimal;
  finanzierungsbedarf: Decimal;
  darlehen: AufgeloestesDarlehen[];
  darlehenSumme: Decimal;
  finanzierungsluecke: Decimal; // >0: Geld fehlt, <0: überfinanziert
  jahresmiete: Decimal;
  mietausfall: Decimal;
  effektiveMiete: Decimal;
  nichtUmlagefaehig: Decimal;
  noi: Decimal;
  zinsen: Decimal;
  tilgung: Decimal;
  kapitaldienst: Decimal;
  cashflowVorSteuern: Decimal;
  werbungskosten: Decimal;
  afaGebaeude: Decimal;
  afaMoebel: Decimal;
  afaSonder: Decimal;
  afa: Decimal;
  afaBasisGebaeude: Decimal;
  sofortErhaltungsaufwand: Decimal;
  anschaffungsnah: boolean;
  steuerlichesErgebnis: Decimal;
  steuer: Decimal;
  cashflowNachSteuern: Decimal;
}

export function nebenkostenBerechnen(input: AnalyseInput) {
  const kp = d(input.kaufpreis);
  const nk = input.nebenkosten;
  if (nk.art === "pauschal") {
    const betrag = kp.times(d(nk.satz));
    return { summe: betrag, posten: [{ label: "Nebenkosten pauschal", betrag, satz: d(nk.satz) }] };
  }
  const posten = [
    { label: "Grunderwerbsteuer", satz: d(nk.grunderwerbsteuerSatz) },
    { label: "Notar", satz: d(nk.notarSatz) },
    { label: "Grundbuch", satz: d(nk.grundbuchSatz) },
    { label: "Makler", satz: d(nk.maklerSatz) },
  ].map((p) => ({ ...p, betrag: kp.times(p.satz) }));
  return { summe: sum(posten.map((p) => p.betrag)), posten };
}

export function afaBerechnen(input: AnalyseInput, jahr = 1) {
  const kp = d(input.kaufpreis);
  const { summe: nk } = nebenkostenBerechnen(input);
  const st = input.steuer;
  const anteil = d(st.gebaeudeAnteil);
  const sanierung = d(input.sanierung);
  const grenze = d(st.anschaffungsnahGrenze ?? "0.15");
  const ak = kp.plus(nk).plus(d(input.sonstigeKaufkosten));
  const gebaeudeAk = ak.times(anteil);
  // 15-%-Grenze bezieht sich auf die Gebäude-Anschaffungskosten (Sanierung netto, innerhalb 3 Jahren)
  const anschaffungsnah = sanierung.gt(gebaeudeAk.times(grenze));
  const afaBasisGebaeude = anschaffungsnah ? gebaeudeAk.plus(sanierung) : gebaeudeAk;
  const satz = d(st.afaSatz);
  // AfA endet, wenn die Bemessungsgrundlage verbraucht ist
  const jahreVoll = satz.gt(0) ? ONE.div(satz) : ZERO;
  let afaGebaeude = ZERO;
  if (satz.gt(0)) {
    const bisher = afaBasisGebaeude.times(satz).times(jahr - 1);
    afaGebaeude = Decimal.max(ZERO, Decimal.min(afaBasisGebaeude.times(satz), afaBasisGebaeude.minus(bisher)));
    if (d(jahr).gt(jahreVoll.ceil())) afaGebaeude = ZERO;
  }
  const nd = st.moebelNutzungsdauerJahre ?? 10;
  const moebel = d(input.moebel);
  const afaMoebel = nd > 0 && jahr <= nd ? moebel.div(nd) : ZERO;
  const sonderJahre = st.sonderAfaJahre ?? 0;
  const afaSonder = st.sonderAfaSatz && jahr <= sonderJahre ? afaBasisGebaeude.times(d(st.sonderAfaSatz)) : ZERO;
  const sofortErhaltungsaufwand = !anschaffungsnah && jahr === 1 ? sanierung : ZERO;
  return { afaGebaeude, afaMoebel, afaSonder, afaBasisGebaeude, anschaffungsnah, sofortErhaltungsaufwand, gebaeudeAk, ak };
}

/** Kernrechnung für das 1. Jahr. */
export function basisBerechnen(input: AnalyseInput): Basis {
  const kaufpreis = d(input.kaufpreis);
  const { summe: nebenkosten, posten } = nebenkostenBerechnen(input);
  const sanierung = d(input.sanierung);
  const moebel = d(input.moebel);
  const sonstigeKaufkosten = d(input.sonstigeKaufkosten);
  const gesamtkosten = kaufpreis.plus(nebenkosten).plus(sanierung).plus(moebel).plus(sonstigeKaufkosten);
  const eigenkapital = d(input.eigenkapital);
  const finanzierungsbedarf = gesamtkosten.minus(eigenkapital);
  const darlehen = loeseDarlehen(input.darlehen, finanzierungsbedarf);
  const darlehenSumme = sum(darlehen.map((x) => x.betrag));
  const finanzierungsluecke = finanzierungsbedarf.minus(darlehenSumme);

  const jahresmiete = d(input.kaltmieteMonat).plus(d(input.stellplatzMonat)).times(12);
  const mietausfall = jahresmiete.times(d(input.mietausfallQuote));
  const effektiveMiete = jahresmiete.minus(mietausfall);
  const k = input.kosten;
  const nichtUmlagefaehig = sum([
    d(k.hausgeldNichtUmlagefaehigJahr),
    d(k.mietverwaltungJahr),
    d(k.instandhaltungJahr),
    d(k.sonstigeJahr),
  ]);
  const noi = effektiveMiete.minus(nichtUmlagefaehig);

  let zinsen: Decimal, tilgung: Decimal;
  if (input.zinsModus === "vereinfacht") {
    ({ zinsen, tilgung } = vereinfachtesJahr(darlehen));
  } else {
    const j1 = jahresSummen(darlehen, 1)[0];
    zinsen = j1.zinsen;
    tilgung = j1.tilgung;
  }
  const kapitaldienst = zinsen.plus(tilgung);
  const cashflowVorSteuern = noi.minus(kapitaldienst);

  const afa = afaBerechnen(input, 1);
  // Werbungskosten: nicht umlagefähige Kosten ohne Rücklagenzuführung, plus geschätzte Rücklagenverwendung
  const werbungskosten = nichtUmlagefaehig
    .minus(d(k.ruecklageZufuehrungJahr))
    .plus(d(k.ruecklageVerwendungJahr))
    .plus(afa.sofortErhaltungsaufwand);
  const afaSumme = afa.afaGebaeude.plus(afa.afaMoebel).plus(afa.afaSonder);
  const steuerlichesErgebnis = effektiveMiete.minus(werbungskosten).minus(zinsen).minus(afaSumme);
  const steuer = steuerlichesErgebnis.times(d(input.steuer.grenzsteuersatz));
  const cashflowNachSteuern = cashflowVorSteuern.minus(steuer);

  return {
    kaufpreis, nebenkosten, nebenkostenPosten: posten, sanierung, moebel, sonstigeKaufkosten, gesamtkosten,
    eigenkapital, finanzierungsbedarf, darlehen, darlehenSumme, finanzierungsluecke,
    jahresmiete, mietausfall, effektiveMiete, nichtUmlagefaehig, noi,
    zinsen, tilgung, kapitaldienst, cashflowVorSteuern,
    werbungskosten, afaGebaeude: afa.afaGebaeude, afaMoebel: afa.afaMoebel, afaSonder: afa.afaSonder, afa: afaSumme,
    afaBasisGebaeude: afa.afaBasisGebaeude, sofortErhaltungsaufwand: afa.sofortErhaltungsaufwand, anschaffungsnah: afa.anschaffungsnah,
    steuerlichesErgebnis, steuer, cashflowNachSteuern,
  };
}

const w = (label: string, wert: Decimal | null, art: "€" | "%" | "n" = "€"): TraceWert => ({
  label,
  wert: wert === null ? "–" : art === "€" ? fmtEuro(wert) : art === "%" ? fmtPct(wert) : fmtNum(wert),
});

export type KennzahlKey =
  | "gesamtkosten" | "bruttomietrendite" | "kaufpreisfaktor" | "preisProQm" | "mieteProQm" | "noi" | "nettomietrendite"
  | "kapitaldienst" | "dscr" | "cashflowVorSteuern" | "cashflowVorSteuernMonat" | "steuerlichesErgebnis"
  | "cashflowNachSteuern" | "cashflowNachSteuernMonat" | "ekRendite" | "beleihungsauslauf" | "afa";

/** Alle Kennzahlen des 1. Jahres mit Formel und eingesetzten Werten. */
export function kennzahlen(input: AnalyseInput): { basis: Basis; k: Record<KennzahlKey, Kennzahl> } {
  const b = basisBerechnen(input);
  const flaeche = input.wohnflaeche ? d(input.wohnflaeche) : null;
  const k = {} as Record<KennzahlKey, Kennzahl>;
  const add = (key: KennzahlKey, label: string, formel: string, werte: TraceWert[], wert: Decimal | null, einheit: Kennzahl["einheit"]) => {
    k[key] = { key, label, formel, werte, wert, einheit };
  };

  add("gesamtkosten", "Gesamtkosten", "Kaufpreis + Nebenkosten + Sanierung + Möbel + sonstige Kosten",
    [w("Kaufpreis", b.kaufpreis), ...b.nebenkostenPosten.map((p) => w(`${p.label}${p.satz ? ` (${fmtPct(p.satz)})` : ""}`, p.betrag)),
     w("Sanierung", b.sanierung), w("Möbel", b.moebel), w("sonstige Kosten", b.sonstigeKaufkosten)], b.gesamtkosten, "€");
  add("bruttomietrendite", "Bruttomietrendite", "Jahreskaltmiete / Kaufpreis",
    [w("Jahreskaltmiete", b.jahresmiete), w("Kaufpreis", b.kaufpreis)], div(b.jahresmiete, b.kaufpreis), "%");
  add("kaufpreisfaktor", "Kaufpreisfaktor", "Kaufpreis / Jahreskaltmiete",
    [w("Kaufpreis", b.kaufpreis), w("Jahreskaltmiete", b.jahresmiete)], div(b.kaufpreis, b.jahresmiete), "x");
  add("preisProQm", "Preis pro m²", "Kaufpreis / Wohnfläche",
    [w("Kaufpreis", b.kaufpreis), w("Wohnfläche (m²)", flaeche, "n")], flaeche ? div(b.kaufpreis, flaeche) : null, "€/m²");
  add("mieteProQm", "Kaltmiete pro m²", "Kaltmiete pro Monat / Wohnfläche",
    [w("Kaltmiete/Monat", d(input.kaltmieteMonat)), w("Wohnfläche (m²)", flaeche, "n")], flaeche ? div(d(input.kaltmieteMonat), flaeche) : null, "€/m²");
  add("noi", "NOI (Reinertrag)", "Jahreskaltmiete − Mietausfall − nicht umlagefähige Kosten",
    [w("Jahreskaltmiete", b.jahresmiete), w(`Mietausfall (${fmtPct(d(input.mietausfallQuote))})`, b.mietausfall), w("nicht umlagefähige Kosten", b.nichtUmlagefaehig)], b.noi, "€");
  add("nettomietrendite", "Nettomietrendite", "NOI / Gesamtkosten",
    [w("NOI", b.noi), w("Gesamtkosten", b.gesamtkosten)], div(b.noi, b.gesamtkosten), "%");
  add("kapitaldienst", "Kapitaldienst", "Zinsen + Tilgung (1. Jahr)" + (input.zinsModus === "vereinfacht" ? ", vereinfacht auf volle Anfangsschuld" : ", aus monatlichem Tilgungsplan"),
    [w("Zinsen", b.zinsen), w("Tilgung", b.tilgung)], b.kapitaldienst, "€");
  add("dscr", "DSCR (Schuldendienstdeckung)", "NOI / (Zinsen + Tilgung)",
    [w("NOI", b.noi), w("Kapitaldienst", b.kapitaldienst)], div(b.noi, b.kapitaldienst), "x");
  add("cashflowVorSteuern", "Cashflow vor Steuern (Jahr)", "NOI − Zinsen − Tilgung",
    [w("NOI", b.noi), w("Zinsen", b.zinsen), w("Tilgung", b.tilgung)], b.cashflowVorSteuern, "€");
  add("cashflowVorSteuernMonat", "Cashflow vor Steuern (Monat)", "(NOI − Zinsen − Tilgung) / 12",
    [w("NOI (Jahr)", b.noi), w("Zinsen (Jahr)", b.zinsen), w("Tilgung (Jahr)", b.tilgung), w("Cashflow vor Steuern (Jahr)", b.cashflowVorSteuern)], b.cashflowVorSteuern.div(12), "€");
  add("afa", "AfA (1. Jahr)", "Gebäude-Bemessungsgrundlage × AfA-Satz + Möbel-AfA + Sonder-AfA",
    [w("Bemessungsgrundlage Gebäude", b.afaBasisGebaeude), w("AfA-Satz", d(input.steuer.afaSatz), "%"), w("Gebäude-AfA", b.afaGebaeude), w("Möbel-AfA", b.afaMoebel), w("Sonder-AfA", b.afaSonder)], b.afa, "€");
  add("steuerlichesErgebnis", "Steuerliches Ergebnis", "Mieteinnahmen − abzugsfähige Werbungskosten − Zinsen − AfA",
    [w("Mieteinnahmen (nach Mietausfall)", b.effektiveMiete), w("abzugsfähige Werbungskosten", b.werbungskosten), w("Zinsen", b.zinsen), w("AfA", b.afa),
     w("davon nicht abziehbar: Rücklagenzuführung", d(input.kosten.ruecklageZufuehrungJahr))], b.steuerlichesErgebnis, "€");
  add("cashflowNachSteuern", "Cashflow nach Steuern (Jahr)", "Cashflow vor Steuern − steuerliches Ergebnis × Grenzsteuersatz (Verlust = Ersparnis)",
    [w("Cashflow vor Steuern", b.cashflowVorSteuern), w("steuerliches Ergebnis", b.steuerlichesErgebnis), w("Grenzsteuersatz", d(input.steuer.grenzsteuersatz), "%"), w("Steuer (− = Ersparnis)", b.steuer)], b.cashflowNachSteuern, "€");
  add("cashflowNachSteuernMonat", "Cashflow nach Steuern (Monat)", "(Cashflow vor Steuern − steuerliches Ergebnis × Grenzsteuersatz) / 12",
    [w("Cashflow vor Steuern (Jahr)", b.cashflowVorSteuern), w("steuerliches Ergebnis", b.steuerlichesErgebnis), w("Grenzsteuersatz", d(input.steuer.grenzsteuersatz), "%"), w("Cashflow nach Steuern (Jahr)", b.cashflowNachSteuern)], b.cashflowNachSteuern.div(12), "€");
  add("ekRendite", "Eigenkapitalrendite 1. Jahr", "(Cashflow nach Steuern + Tilgung) / Eigenkapital – ohne Wertsteigerung",
    [w("Cashflow nach Steuern", b.cashflowNachSteuern), w("Tilgung", b.tilgung), w("Eigenkapital", b.eigenkapital)],
    b.eigenkapital.gt(0) ? b.cashflowNachSteuern.plus(b.tilgung).div(b.eigenkapital) : null, "%");
  add("beleihungsauslauf", "Beleihungsauslauf", "Darlehenssumme / Kaufpreis",
    [w("Darlehenssumme", b.darlehenSumme), w("Kaufpreis", b.kaufpreis)], div(b.darlehenSumme, b.kaufpreis), "%");
  return { basis: b, k };
}
