import { describe, it, expect } from "vitest";
import { kennzahlen, maxKaufpreise, d, type AnalyseInput } from "@/lib/calc";

/** Pflicht-Testfall aus der Aufgabenstellung. */
export const pflichtInput: AnalyseInput = {
  kaufpreis: 150000,
  nebenkosten: { art: "pauschal", satz: "0.10" },
  eigenkapital: 30000,
  darlehen: [{ name: "Bank", rest: true, sollzins: "0.04", tilgung: "0.02", zinsbindungJahre: 10 }],
  kaltmieteMonat: 750,
  mietausfallQuote: "0.03",
  kosten: { hausgeldNichtUmlagefaehigJahr: 1200, ruecklageZufuehrungJahr: 0 },
  steuer: { gebaeudeAnteil: "0.8", afaSatz: "0.02", grenzsteuersatz: "0.35" },
  prognose: { mietsteigerung: 0, kostensteigerung: 0, wertsteigerung: 0, verkaufskostenQuote: 0 },
  zinsModus: "vereinfacht",
};

const r2 = (x: ReturnType<typeof d> | null) => x!.toDecimalPlaces(2).toString();

describe("Pflicht-Testfall", () => {
  const { basis: b, k } = kennzahlen(pflichtInput);

  it("Gesamtkosten und Darlehen", () => {
    expect(b.gesamtkosten.toString()).toBe("165000");
    expect(b.darlehenSumme.toString()).toBe("135000");
  });
  it("Bruttomietrendite 6,00 %, Faktor 16,67", () => {
    expect(r2(k.bruttomietrendite.wert!.times(100))).toBe("6");
    expect(r2(k.kaufpreisfaktor.wert)).toBe("16.67");
  });
  it("NOI 7.530 €, Nettomietrendite 4,56 %", () => {
    expect(b.noi.toString()).toBe("7530");
    expect(r2(k.nettomietrendite.wert!.times(100))).toBe("4.56");
  });
  it("Kapitaldienst 8.100 €, DSCR 0,93", () => {
    expect(b.kapitaldienst.toString()).toBe("8100");
    expect(r2(k.dscr.wert)).toBe("0.93");
  });
  it("Cashflow vor Steuern −570 €/Jahr (−47,50 €/Monat)", () => {
    expect(b.cashflowVorSteuern.toString()).toBe("-570");
    expect(r2(k.cashflowVorSteuernMonat.wert)).toBe("-47.5");
  });
  it("Steuerliches Ergebnis −510 €, Cashflow nach Steuern −391,50 €", () => {
    expect(b.afa.toString()).toBe("2640");
    expect(b.steuerlichesErgebnis.toString()).toBe("-510");
    expect(b.cashflowNachSteuern.toString()).toBe("-391.5");
  });
  it("Maximaler Kaufpreis für Cashflow 0 vor Steuern ≈ 141.364 €", () => {
    const mp = maxKaufpreise(pflichtInput, { cashflowMonat: 0 });
    expect(mp.cashflow!.toDecimalPlaces(0).toString()).toBe("141364");
    // exakt: 7530/0,06 = 125.500 Darlehen → (125.500 + 30.000) / 1,1
    expect(mp.cashflow!.minus("141363.636").abs().lt("0.01")).toBe(true);
  });
  it("Jede Kennzahl hat Formel und eingesetzte Werte", () => {
    for (const x of Object.values(k)) {
      expect(x.formel.length).toBeGreaterThan(3);
      expect(x.werte.length).toBeGreaterThan(0);
    }
  });
});
