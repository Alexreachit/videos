import { describe, it, expect } from "vitest";
import {
  d, tilgungsplan, jahresSummen, basisBerechnen, prognose, verkauf, irr, breakEvenMiete, stresstest, KEIN_STRESS,
  stresstestEinzeln, bewerten, verhandlung, maxKaufpreise, type AnalyseInput, type BewertungsConfig,
} from "@/lib/calc";
import { fmtEuro, fmtPct, fmtNum, parseDe } from "@/lib/format";
import { pflichtInput } from "./pflichttestfall.test";
import bewertungsConfig from "../config/bewertung.json";

const cfg = bewertungsConfig as unknown as BewertungsConfig;

describe("Formatierung (de-DE, ohne Float)", () => {
  it("formatiert Beträge", () => {
    expect(fmtEuro("1234.56")).toBe("1.234,56 €");
    expect(fmtEuro(-47.5)).toBe("−47,50 €");
    expect(fmtEuro("0.005")).toBe("0,01 €");
    expect(fmtPct("0.0456")).toBe("4,56 %");
    expect(fmtNum("1234567.891", 1)).toBe("1.234.567,9");
  });
  it("parst deutsche Eingaben", () => {
    expect(parseDe("1.234,56 €")).toBe("1234.56");
    expect(parseDe("150.000")).toBe("150000");
    expect(parseDe("4,5 %")).toBe("4.5");
    expect(parseDe("0.04")).toBe("0.04");
    expect(parseDe("0.043")).toBe("0.043"); // kein Tausenderpunkt bei führender 0
    expect(parseDe("1.500")).toBe("1500");
    expect(parseDe("abc")).toBeNull();
    expect(parseDe("")).toBeNull();
  });
  it("Dezimalrechnung ohne Float-Fehler", () => {
    expect(d("0.1").plus("0.2").toString()).toBe("0.3");
  });
});

describe("Tilgungsplan", () => {
  const dl = { name: "A", betrag: d(100000), sollzins: "0.036", tilgung: "0.02", zinsbindungJahre: 10 };
  const plan = tilgungsplan(dl);
  it("erster Monat: Zins 300 €, Rate 466,67 €", () => {
    expect(plan[0].zinsen.toString()).toBe("300");
    expect(plan[0].rate.toDecimalPlaces(2).toString()).toBe("466.67");
  });
  it("Zinsen + Tilgung = Rate, Restschuld sinkt monoton und endet bei 0", () => {
    for (const z of plan.slice(0, 120)) expect(z.zinsen.plus(z.tilgung).minus(z.rate).abs().lt("1e-20")).toBe(true);
    for (let i = 1; i < plan.length; i++) expect(plan[i].restschuld.lte(plan[i - 1].restschuld)).toBe(true);
    expect(plan[plan.length - 1].restschuld.isZero()).toBe(true);
  });
  it("Anschlusszins erhöht die Rate nach der Zinsbindung", () => {
    const p2 = tilgungsplan({ ...dl, anschlusszins: "0.056" });
    expect(p2[120].rate.gt(p2[119].rate)).toBe(true);
    expect(p2[120].zinssatz.toString()).toBe("0.056");
  });
  it("tilgungsfreie Zeit: nur Zinsen", () => {
    const p = tilgungsplan({ ...dl, tilgungsfreiMonate: 12 });
    expect(p[11].tilgung.isZero()).toBe(true);
    expect(p[11].restschuld.toString()).toBe("100000");
    expect(p[12].tilgung.gt(0)).toBe(true);
  });
  it("Sondertilgung am Jahresende", () => {
    const p = tilgungsplan({ ...dl, sondertilgungJahr: 5000 });
    expect(p[11].sondertilgung.toString()).toBe("5000");
    expect(p.length).toBeLessThan(plan.length);
  });
  it("Jahressummen mehrerer Darlehen", () => {
    const js = jahresSummen([dl, { ...dl, name: "KfW", betrag: d(50000), sollzins: "0.02" }], 2);
    expect(js[0].zinsen.gt(4000)).toBe(true);
    expect(js[1].restschuld.lt(js[0].restschuld)).toBe(true);
  });
});

describe("Steuer", () => {
  it("Sanierung über 15 % wird anschaffungsnah aktiviert, darunter Sofortabzug", () => {
    const gross = basisBerechnen({ ...pflichtInput, sanierung: 25000 });
    expect(gross.anschaffungsnah).toBe(true);
    expect(gross.sofortErhaltungsaufwand.isZero()).toBe(true);
    expect(gross.afaBasisGebaeude.toString()).toBe("157000"); // 132.000 + 25.000
    const klein = basisBerechnen({ ...pflichtInput, sanierung: 10000 });
    expect(klein.anschaffungsnah).toBe(false); // Grenze 19.800
    expect(klein.sofortErhaltungsaufwand.toString()).toBe("10000");
  });
  it("Rücklagenzuführung belastet Cashflow, ist aber nicht abziehbar", () => {
    const mit = basisBerechnen({ ...pflichtInput, kosten: { hausgeldNichtUmlagefaehigJahr: 1800, ruecklageZufuehrungJahr: 600 } });
    const ohne = basisBerechnen(pflichtInput);
    expect(mit.cashflowVorSteuern.toString()).toBe(ohne.cashflowVorSteuern.minus(600).toString());
    expect(mit.steuerlichesErgebnis.toString()).toBe(ohne.steuerlichesErgebnis.toString());
  });
  it("Möbel-AfA über Nutzungsdauer", () => {
    const b = basisBerechnen({ ...pflichtInput, moebel: 5000, steuer: { ...pflichtInput.steuer, moebelNutzungsdauerJahre: 10 } });
    expect(b.afaMoebel.toString()).toBe("500");
  });
});

describe("Prognose, Verkauf, IRR", () => {
  it("IRR einer bekannten Reihe (−100, 110) = 10 %", () => {
    expect(irr([d(-100), d(110)])!.toDecimalPlaces(6).toString()).toBe("0.1");
    expect(irr([d(-1000), d(0), d(0), d(1331)])!.toDecimalPlaces(6).toString()).toBe("0.1");
    expect(irr([d(100), d(100)])).toBeNull();
  });
  const input: AnalyseInput = { ...pflichtInput, zinsModus: "monatlich", prognose: { mietsteigerung: "0.015", kostensteigerung: "0.02", wertsteigerung: "0.01", verkaufskostenQuote: "0.05" } };
  const pr = prognose(input, 30);
  it("30 Jahre Prognose mit steigender Miete und sinkender Restschuld", () => {
    expect(pr).toHaveLength(30);
    expect(pr[29].miete.gt(pr[0].miete)).toBe(true);
    expect(pr[29].restschuld.lt(pr[0].restschuld)).toBe(true);
  });
  it("Verkauf vor 10 Jahren versteuert, danach steuerfrei", () => {
    const v5 = verkauf(input, 5, pr), v10 = verkauf(input, 10, pr);
    expect(v5.steuerfrei).toBe(false);
    expect(v10.steuerfrei).toBe(true);
    expect(v10.steuerVerkauf.isZero()).toBe(true);
    for (const j of [10, 15, 20, 30]) expect(verkauf(input, j, pr).irr).not.toBeNull();
  });
  it("ohne Eigenkapital kein IRR, aber Vermögenszuwachs", () => {
    const v = verkauf({ ...input, eigenkapital: 0 }, 10);
    expect(v.irr).toBeNull();
    expect(v.irrHinweis).toMatch(/Eigenkapital/);
  });
});

describe("Ziele", () => {
  it("Break-even-Miete ergibt Cashflow 0", () => {
    const m = breakEvenMiete(pflichtInput)!;
    const b = basisBerechnen({ ...pflichtInput, kaltmieteMonat: m.toString() });
    expect(b.cashflowVorSteuern.abs().lt("1e-10")).toBe(true);
  });
  it("Zielpreis mit 10 % Leerstand liegt unter dem ohne", () => {
    const a = maxKaufpreise(pflichtInput, { cashflowMonat: 0 }).zielpreis!;
    const b = maxKaufpreise(pflichtInput, { cashflowMonat: 0, zielMietausfall: "0.10" }).zielpreis!;
    expect(b.lt(a)).toBe(true);
  });
});

describe("Stresstest", () => {
  it("ohne Stress = Basis-Cashflow, Reserve-Reichweite = Reserve / Monatsdefizit", () => {
    const s = stresstest(pflichtInput, KEIN_STRESS, 5000);
    expect(s.cashflowJahr.toString()).toBe("-570");
    expect(s.reserveMonate!.toDecimalPlaces(2).toString()).toBe("105.26"); // 5000 / 47,50
  });
  it("Zinsstress wirkt nach der Zinsbindung", () => {
    const s = stresstest({ ...pflichtInput, zinsModus: "monatlich" }, { ...KEIN_STRESS, anschlusszinsDelta: "0.04" }, 5000);
    expect(s.bezugsjahr).toBe(11);
    expect(s.cashflowJahr.lt(-570)).toBe(true);
  });
  it("Sonderumlage größer als Reserve → reicht nicht", () => {
    const s = stresstest(pflichtInput, { ...KEIN_STRESS, einmalkosten: 10000 }, 5000);
    expect(s.reserveReichtNicht).toBe(true);
  });
  it("Leerstand 6 Monate kostet 6 Mieten + umlagefähige Kosten, abzüglich Pauschalausfall", () => {
    const s = stresstest({ ...pflichtInput, kosten: { ...pflichtInput.kosten, umlagefaehigJahr: 1200 } }, { ...KEIN_STRESS, leerstandMonate: 6 }, 0);
    expect(s.einmalbelastung.toString()).toBe(String(4500 + 600 - 270));
  });
  it("alle Einzeltests laufen", () => {
    expect(stresstestEinzeln(pflichtInput, 5000)).toHaveLength(7);
  });
});

describe("Bewertung / Ampel", () => {
  const vollStatus = Object.fromEntries(cfg.pflichtfelder.map((f) => [f, "belegt" as const]));
  const gut: AnalyseInput = { ...pflichtInput, kaufpreis: 100000, darlehen: [{ name: "Bank", rest: true, sollzins: "0.035", tilgung: "0.02", zinsbindungJahre: 15 }] };
  const merkmale = { energieKlasse: "C", zustand: "gut" as const, marktmieteMonat: 800, standort: { "ÖPNV": "gut" as const } };

  it("Pflicht-Testfall: Ziele verfehlt → nicht grün, Zielpreis genannt", () => {
    const r = bewerten({ input: pflichtInput, ziele: { cashflowMonat: 0, zielMietausfall: "0.10" }, reserve: 5000, config: cfg, merkmale: {}, datenstatus: vollStatus });
    expect(r.ampel).not.toBe("gruen");
    expect(r.zielpreis).not.toBeNull();
  });
  it("gutes Objekt mit vollständigen Daten → grün", () => {
    const r = bewerten({ input: gut, ziele: { cashflowMonat: 0, zielMietausfall: "0.10" }, reserve: 15000, config: cfg, merkmale, datenstatus: vollStatus });
    expect(r.zieleErfuellt).toBe(true);
    expect(r.ampel).toBe("gruen");
  });
  it("fehlende Pflichtdaten → nie grün", () => {
    const r = bewerten({ input: gut, ziele: { cashflowMonat: 0, zielMietausfall: "0.10" }, reserve: 15000, config: cfg, merkmale, datenstatus: { ...vollStatus, energieKlasse: "fehlt" } });
    expect(r.ampel).toBe("gelb");
    expect(r.fehlendePflichtfelder).toContain("energieKlasse");
  });
  it("K.-o.-Kriterium schlägt Score → rot", () => {
    const r = bewerten({ input: gut, ziele: { cashflowMonat: 0 }, reserve: 15000, config: cfg, merkmale: { ...merkmale, mietrueckstaende: true }, datenstatus: vollStatus });
    expect(r.ampel).toBe("rot");
    expect(r.ko.length).toBeGreaterThan(0);
  });
  it("Score 0–100, Gewichte wirken", () => {
    const r = bewerten({ input: gut, ziele: {}, reserve: 15000, config: cfg, merkmale, datenstatus: vollStatus });
    expect(r.score).toBeGreaterThanOrEqual(0);
    expect(r.score).toBeLessThanOrEqual(100);
    const nurDaten = bewerten({ input: gut, ziele: {}, reserve: 15000, config: { ...cfg, gewichte: { cashflowRendite: 0, standort: 0, zustandEnergie: 0, finanzierungsrisiko: 0, mietpotenzial: 0, datenqualitaet: 1 } }, merkmale, datenstatus: vollStatus });
    expect(nurDaten.score).toBe(100);
  });
});

describe("Verhandlung", () => {
  it("liefert Zielpreis und datenbasierte Argumente", () => {
    const v = verhandlung(pflichtInput, { cashflowMonat: 0, zielMietausfall: "0.10" }, { energieKlasse: "G", heizungBaujahr: 1995 }, {}, new Date("2026-12-16"));
    expect(v.zielpreis!.lt(150000)).toBe(true);
    expect(v.argumente.some((a) => a.text.includes("Energieklasse G"))).toBe(true);
    expect(v.argumente.some((a) => a.text.includes("31 Jahre"))).toBe(true);
  });
});
