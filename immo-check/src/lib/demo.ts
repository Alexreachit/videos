/**
 * Drei DEMO-Objekte. Alle Werte sind ERFUNDEN und nur zum Ausprobieren gedacht.
 * Sie sind in der App mit "DEMO" markiert und tragen als Quelle "Demo-Daten (erfunden)".
 */
import type { FeldMap, FeldWert } from "./felder";
import type { DarlehenPlain } from "./mapping";
import { startFelder } from "./mapping";

const Q = "Demo-Daten (erfunden)";
const f = (value: string, status: FeldWert["status"] = "belegt"): FeldWert => ({ value, quelle: Q, datum: "2026-12-16", status });

const dl = (p: Partial<DarlehenPlain>): DarlehenPlain => ({
  name: "Bankdarlehen", typ: "bank", rest: true, betrag: null, sollzins: "0.043", tilgung: "0.02", zinsbindungJahre: 10,
  anschlusszins: null, sondertilgung: null, tilgungsfreiMonate: 0, quelle: Q, status: "belegt", ...p,
});

export function demoObjekte(profil: FeldMap): { name: string; felder: FeldMap; darlehen: DarlehenPlain[]; notiz: string; status: string }[] {
  const basis = startFelder(profil);
  return [
    {
      name: "DEMO Leipzig-Gohlis, 2-Zi.-Altbau-ETW",
      status: "geprüft",
      notiz: "Demo: gute Lage, aber zu teuer für Vollfinanzierung.",
      felder: {
        ...basis,
        adresse: f("Musterstraße 1 (Demo)"), plz: f("04155"), ort: f("Leipzig"), bundesland: f("SN"), objektart: f("ETW"),
        baujahr: f("1910"), wohnflaeche: f("58"), zimmer: f("2"), etage: f("2. OG"), aufzug: f("false"), balkon: f("true"),
        zustand: f("gut"), denkmalschutz: f("false"), erbbaurecht: f("false"),
        energieAusweisart: f("Verbrauchsausweis"), energieKlasse: f("E"), energieKennwert: f("148"), heizungsart: f("Gas-Zentralheizung"), heizungBaujahr: f("2008"),
        kaufpreis: f("165000"), vergleichspreisProQm: f("2600", "geschätzt"),
        kaltmieteIst: f("610"), marktmiete: f("640", "geschätzt"), mietspiegel: f("8.9"), vermietet: f("true"), mietbeginn: f("2021-04-01"), staffelIndex: f("keine"), kaution: f("1830"), mietrueckstaende: f("false"),
        hausgeldUmlagefaehig: f("160"), hausgeldNichtUmlagefaehig: f("95"), erhaltungsruecklageZufuehrung: f("45"), instandhaltungEigen: f("300", "geschätzt"),
        erhaltungsruecklageHoehe: f("4200"), miteigentumsanteil: f("38/1000"), protokolleGeprueft: f("true"), sonderumlagenGeplant: f("0"), teilungserklaerungGeprueft: f("true"),
        gebaeudeAnteil: f("0.75", "geschätzt"),
        einwohnerentwicklung: f("sehr gut"), arbeitslosigkeit: f("gut"), leerstand: f("gut"), kaufkraft: f("mittel"), arbeitgeber: f("gut"), hochschule: f("sehr gut"), oepnv: f("sehr gut"), laerm: f("mittel"), mikrolage: f("gut"), hochwasserRisiko: f("gering"),
      },
      darlehen: [dl({})],
    },
    {
      name: "DEMO Halle-Paulusviertel, 3-Zi.-ETW",
      status: "besichtigt",
      notiz: "Demo: Preis verhandelbar, KfW-Anteil, geplante Sonderumlage.",
      felder: {
        ...basis,
        adresse: f("Beispielweg 7 (Demo)"), plz: f("06114"), ort: f("Halle (Saale)"), bundesland: f("ST"), objektart: f("ETW"),
        baujahr: f("1998"), wohnflaeche: f("71"), zimmer: f("3"), etage: f("1. OG"), aufzug: f("false"), balkon: f("true"),
        zustand: f("mittel"), denkmalschutz: f("false"), erbbaurecht: f("false"),
        energieAusweisart: f("Bedarfsausweis"), energieKlasse: f("D"), energieKennwert: f("118"), heizungsart: f("Fernwärme"), heizungBaujahr: f("1998"),
        kaufpreis: f("92000"), maklerSatz: f("0.0357"), vergleichspreisProQm: f("1350", "geschätzt"),
        kaltmieteIst: f("540"), marktmiete: f("575", "geschätzt"), mietspiegel: f("7.4"), vermietet: f("true"), mietbeginn: f("2019-09-01"), staffelIndex: f("keine"), mietrueckstaende: f("false"),
        hausgeldUmlagefaehig: f("150"), hausgeldNichtUmlagefaehig: f("85"), erhaltungsruecklageZufuehrung: f("40"), instandhaltungEigen: f("250", "geschätzt"),
        erhaltungsruecklageHoehe: f("1500"), miteigentumsanteil: f("52/1000"), protokolleGeprueft: f("true"), sonderumlagenGeplant: f("4000"), teilungserklaerungGeprueft: f("false"),
        gebaeudeAnteil: f("0.8", "geschätzt"), eigenkapital: f("5000"),
        einwohnerentwicklung: f("mittel"), arbeitslosigkeit: f("mittel"), leerstand: f("mittel"), kaufkraft: f("mittel"), arbeitgeber: f("gut"), hochschule: f("gut"), oepnv: f("gut"), laerm: f("gut"), mikrolage: f("gut"), hochwasserRisiko: f("gering"),
      },
      darlehen: [dl({ zinsbindungJahre: 15, sollzins: "0.045" }), dl({ name: "KfW-Förderdarlehen", typ: "kfw", rest: false, betrag: "25000", sollzins: "0.028", tilgung: "0.025", zinsbindungJahre: 10, tilgungsfreiMonate: 12 })],
    },
    {
      name: "DEMO Zeitz-Zentrum, 2-Zi.-ETW",
      status: "gefunden",
      notiz: "Demo: günstiger Einstieg, Cashflow auch bei 10 % Leerstand positiv – Standort schwächer.",
      felder: {
        ...basis,
        adresse: f("Testgasse 3 (Demo)"), plz: f("06712"), ort: f("Zeitz"), bundesland: f("ST"), objektart: f("ETW"),
        baujahr: f("1996"), wohnflaeche: f("54"), zimmer: f("2"), etage: f("EG"), aufzug: f("false"), balkon: f("false"),
        zustand: f("gut"), denkmalschutz: f("false"), erbbaurecht: f("false"),
        energieAusweisart: f("Verbrauchsausweis"), energieKlasse: f("C"), energieKennwert: f("95"), heizungsart: f("Gas-Brennwert"), heizungBaujahr: f("2016"),
        kaufpreis: f("39000"), maklerSatz: f("0"), vergleichspreisProQm: f("800", "geschätzt"),
        kaltmieteIst: f("340"), marktmiete: f("355", "geschätzt"), mietspiegel: f("6.2", "geschätzt"), vermietet: f("true"), mietbeginn: f("2022-01-01"), staffelIndex: f("keine"), mietrueckstaende: f("false"),
        hausgeldUmlagefaehig: f("110"), hausgeldNichtUmlagefaehig: f("65"), erhaltungsruecklageZufuehrung: f("30"), instandhaltungEigen: f("200", "geschätzt"),
        erhaltungsruecklageHoehe: f("2600"), miteigentumsanteil: f("61/1000"), protokolleGeprueft: f("true"), sonderumlagenGeplant: f("0"), teilungserklaerungGeprueft: f("true"),
        gebaeudeAnteil: f("0.85", "geschätzt"), eigenkapital: f("6000"),
        einwohnerentwicklung: f("schlecht"), arbeitslosigkeit: f("mittel"), leerstand: f("schlecht"), kaufkraft: f("mittel"), arbeitgeber: f("mittel"), hochschule: f("schlecht"), oepnv: f("gut"), laerm: f("gut"), mikrolage: f("gut"), hochwasserRisiko: f("gering"),
      },
      darlehen: [dl({ zinsbindungJahre: 15, sollzins: "0.042" })],
    },
  ];
}
