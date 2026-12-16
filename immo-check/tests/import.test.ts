import { describe, it, expect } from "vitest";
import { exposeAuslesen, bundeslandAusPlz } from "@/lib/import/expose";

const expose = `Gepflegte 2-Zimmer-Wohnung mit Balkon in Leipzig-Gohlis
Lindenthaler Straße 12, 04155 Leipzig
Kaufpreis: 149.500 €
Wohnfläche ca. 61,5 m²
Zimmer: 2
Etage: 2. OG
Baujahr: 1912
Die Wohnung ist vermietet. Nettokaltmiete monatlich 585,00 EUR
Hausgeld: 248 € monatlich, davon nicht umlagefähig 96,50 €
Erhaltungsrücklage anteilig: 3.850 €
Käuferprovision: 3,57 % inkl. MwSt.
Energieausweis: Verbrauchsausweis, Endenergieverbrauch 132,4 kWh/(m²·a), Energieeffizienzklasse E
Heizungsart: Gas-Zentralheizung
Baujahr Heizung: 2006
Kein Aufzug.`;

describe("Exposé-Import", () => {
  const f = Object.fromEntries(exposeAuslesen(expose).map((x) => [x.key, x]));
  it("liest Kerndaten", () => {
    expect(f.kaufpreis.value).toBe("149500");
    expect(f.wohnflaeche.value).toBe("61.5");
    expect(f.zimmer.value).toBe("2");
    expect(f.baujahr.value).toBe("1912");
    expect(f.plz.value).toBe("04155");
    expect(f.ort.value).toBe("Leipzig");
    expect(f.bundesland.value).toBe("SN");
    expect(f.bundesland.status).toBe("geschätzt");
    expect(f.adresse.value).toBe("Lindenthaler Straße 12");
  });
  it("liest Miete, Hausgeld, Rücklage, Provision", () => {
    expect(f.kaltmieteIst.value).toBe("585.00");
    expect(f.vermietet.value).toBe("true");
    expect(f.hausgeldNichtUmlagefaehig.value).toBe("96.50");
    expect(f._hausgeldGesamt.value).toBe("248");
    expect(f.erhaltungsruecklageHoehe.value).toBe("3850");
    expect(f.maklerSatz.value).toBe("0.0357");
  });
  it("liest Energie und Ausstattung", () => {
    expect(f.energieKlasse.value).toBe("E");
    expect(f.energieKennwert.value).toBe("132.4");
    expect(f.energieAusweisart.value).toBe("Verbrauchsausweis");
    expect(f.heizungBaujahr.value).toBe("2006");
    expect(f.baujahr.value).toBe("1912"); // nicht mit Heizungsbaujahr verwechselt
    expect(f.balkon.value).toBe("true");
    expect(f.aufzug.value).toBe("false");
  });
  it("jede Fundstelle enthält den Originaltext", () => {
    for (const x of Object.values(f)) expect(x.fundstelle.length).toBeGreaterThan(5);
  });
  it("erfindet nichts bei leerem Text", () => {
    expect(exposeAuslesen("Schöne Wohnung, ruhige Lage.")).toEqual([]);
  });
  it("PLZ-Zuordnung der Suchregion", () => {
    expect(bundeslandAusPlz("06108")).toBe("ST"); // Halle
    expect(bundeslandAusPlz("07743")).toBe("TH"); // Jena
    expect(bundeslandAusPlz("99084")).toBe("TH"); // Erfurt
    expect(bundeslandAusPlz("06712")).toBe("ST"); // Zeitz
    expect(bundeslandAusPlz("04109")).toBe("SN"); // Leipzig
  });
});
