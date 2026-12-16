/**
 * Feldkatalog: jede Eingabe der Objektanalyse mit Gruppe (A–I), Typ und Einheit.
 * Prozentwerte werden als Dezimalbruch gespeichert ("0.04" = 4 %), Geldwerte als Euro-Dezimalstring.
 */
import type { DatenStatus } from "./calc/types";

export type FeldTyp = "geld" | "prozent" | "zahl" | "jahr" | "text" | "langtext" | "janein" | "auswahl" | "datum";

export interface FeldDef {
  key: string;
  label: string;
  gruppe: GruppeKey;
  typ: FeldTyp;
  einheit?: string;
  optionen?: string[];
  hilfe?: string;
}

export type GruppeKey = "A" | "B" | "C" | "D" | "E" | "F" | "H" | "I" | "P";
export const GRUPPEN: Record<GruppeKey, string> = {
  A: "A) Objekt",
  B: "B) Energie",
  C: "C) Kauf",
  D: "D) Miete",
  E: "E) Laufende Kosten",
  F: "F) WEG",
  H: "H) Steuer",
  I: "I) Standort",
  P: "Prognose-Annahmen",
};

export const NOTEN = ["sehr gut", "gut", "mittel", "schlecht", "sehr schlecht"];
export const BUNDESLAENDER = ["BW", "BY", "BE", "BB", "HB", "HH", "HE", "MV", "NI", "NW", "RP", "SL", "SN", "ST", "SH", "TH"];
export const KAUFSTATUS = ["gefunden", "geprüft", "besichtigt", "Angebot", "Finanzierung", "Notar", "gekauft", "abgelehnt"] as const;

export const FELDER: FeldDef[] = [
  // A) Objekt
  { key: "adresse", label: "Adresse", gruppe: "A", typ: "text" },
  { key: "plz", label: "PLZ", gruppe: "A", typ: "text" },
  { key: "ort", label: "Ort", gruppe: "A", typ: "text" },
  { key: "bundesland", label: "Bundesland", gruppe: "A", typ: "auswahl", optionen: BUNDESLAENDER },
  { key: "objektart", label: "Objektart", gruppe: "A", typ: "auswahl", optionen: ["ETW", "MFH"] },
  { key: "baujahr", label: "Baujahr", gruppe: "A", typ: "jahr" },
  { key: "wohnflaeche", label: "Wohnfläche", gruppe: "A", typ: "zahl", einheit: "m²" },
  { key: "zimmer", label: "Zimmer", gruppe: "A", typ: "zahl" },
  { key: "etage", label: "Etage", gruppe: "A", typ: "text" },
  { key: "aufzug", label: "Aufzug", gruppe: "A", typ: "janein" },
  { key: "balkon", label: "Balkon", gruppe: "A", typ: "janein" },
  { key: "stellplatz", label: "Stellplatz", gruppe: "A", typ: "janein" },
  { key: "zustand", label: "Zustand", gruppe: "A", typ: "auswahl", optionen: NOTEN },
  { key: "grundstuecksflaeche", label: "Grundstücksfläche (anteilig)", gruppe: "A", typ: "zahl", einheit: "m²" },
  { key: "bodenrichtwert", label: "Bodenrichtwert", gruppe: "A", typ: "geld", einheit: "€/m²", hilfe: "BORIS-Portal des Landes" },
  { key: "denkmalschutz", label: "Denkmalschutz", gruppe: "A", typ: "janein" },
  { key: "erbbaurecht", label: "Erbbaurecht", gruppe: "A", typ: "janein" },
  { key: "erbbaurechtRestJahre", label: "Erbbaurecht Restlaufzeit", gruppe: "A", typ: "zahl", einheit: "Jahre" },
  { key: "erbbauzinsJahr", label: "Erbbauzins", gruppe: "A", typ: "geld", einheit: "€/Jahr" },
  // B) Energie
  { key: "energieAusweisart", label: "Ausweisart", gruppe: "B", typ: "auswahl", optionen: ["Bedarfsausweis", "Verbrauchsausweis", "keiner"] },
  { key: "energieKlasse", label: "Energieklasse", gruppe: "B", typ: "auswahl", optionen: ["A+", "A", "B", "C", "D", "E", "F", "G", "H"] },
  { key: "energieKennwert", label: "Kennwert", gruppe: "B", typ: "zahl", einheit: "kWh/(m²·a)" },
  { key: "heizungsart", label: "Heizungsart", gruppe: "B", typ: "text" },
  { key: "heizungBaujahr", label: "Heizung Baujahr", gruppe: "B", typ: "jahr" },
  { key: "fenster", label: "Fenster", gruppe: "B", typ: "text" },
  { key: "daemmung", label: "Dämmung", gruppe: "B", typ: "text" },
  { key: "sanierungspflichten", label: "Absehbare Sanierungspflichten", gruppe: "B", typ: "langtext", hilfe: "GModG: Nachrüstpflichten binnen 2 Jahren nach Eigentümerwechsel" },
  // C) Kauf
  { key: "kaufpreis", label: "Kaufpreis", gruppe: "C", typ: "geld", einheit: "€" },
  { key: "grunderwerbsteuerSatz", label: "Grunderwerbsteuer", gruppe: "C", typ: "prozent", hilfe: "wird aus dem Bundesland vorbelegt (config/recht.json)" },
  { key: "notarSatz", label: "Notar", gruppe: "C", typ: "prozent" },
  { key: "grundbuchSatz", label: "Grundbuch", gruppe: "C", typ: "prozent" },
  { key: "maklerSatz", label: "Makler (Käuferanteil)", gruppe: "C", typ: "prozent" },
  { key: "sanierung", label: "Sanierung/Renovierung", gruppe: "C", typ: "geld", einheit: "€" },
  { key: "moebel", label: "Möbel/Küche", gruppe: "C", typ: "geld", einheit: "€" },
  { key: "sonstigeKaufkosten", label: "Sonstige Kosten", gruppe: "C", typ: "geld", einheit: "€" },
  { key: "vergleichspreisProQm", label: "Vergleichspreis", gruppe: "C", typ: "geld", einheit: "€/m²", hilfe: "z. B. Gutachterausschuss/Grundstücksmarktbericht" },
  // D) Miete
  { key: "kaltmieteIst", label: "Ist-Kaltmiete", gruppe: "D", typ: "geld", einheit: "€/Monat" },
  { key: "marktmiete", label: "Marktmiete", gruppe: "D", typ: "geld", einheit: "€/Monat" },
  { key: "mietspiegel", label: "Mietspiegel", gruppe: "D", typ: "geld", einheit: "€/m²" },
  { key: "vermietet", label: "Vermietet", gruppe: "D", typ: "janein" },
  { key: "mietbeginn", label: "Mietbeginn", gruppe: "D", typ: "datum" },
  { key: "letzteErhoehung", label: "Letzte Mieterhöhung", gruppe: "D", typ: "datum" },
  { key: "staffelIndex", label: "Staffel/Index", gruppe: "D", typ: "auswahl", optionen: ["keine", "Staffelmiete", "Indexmiete"] },
  { key: "stellplatzMiete", label: "Stellplatzmiete", gruppe: "D", typ: "geld", einheit: "€/Monat" },
  { key: "kaution", label: "Kaution", gruppe: "D", typ: "geld", einheit: "€" },
  { key: "mietrueckstaende", label: "Mietrückstände", gruppe: "D", typ: "janein" },
  { key: "mietausfallQuote", label: "Mietausfallwagnis", gruppe: "D", typ: "prozent" },
  // E) Laufende Kosten
  { key: "hausgeldUmlagefaehig", label: "Hausgeld umlagefähig", gruppe: "E", typ: "geld", einheit: "€/Monat" },
  { key: "hausgeldNichtUmlagefaehig", label: "Hausgeld nicht umlagefähig (inkl. WEG-Verwaltung und Rücklage)", gruppe: "E", typ: "geld", einheit: "€/Monat" },
  { key: "erhaltungsruecklageZufuehrung", label: "davon Zuführung Erhaltungsrücklage", gruppe: "E", typ: "geld", einheit: "€/Monat", hilfe: "belastet den Cashflow, steuerlich erst bei Verwendung abziehbar" },
  { key: "mietverwaltung", label: "Mietverwaltung (SE-Verwaltung)", gruppe: "E", typ: "geld", einheit: "€/Monat" },
  { key: "instandhaltungEigen", label: "Eigene Instandhaltung (Sondereigentum)", gruppe: "E", typ: "geld", einheit: "€/Jahr" },
  { key: "grundsteuer", label: "Grundsteuer", gruppe: "E", typ: "geld", einheit: "€/Jahr", hilfe: "nur eintragen, wenn NICHT umgelegt bzw. nicht im Hausgeld" },
  { key: "versicherung", label: "Versicherung (nicht umlagefähig)", gruppe: "E", typ: "geld", einheit: "€/Jahr" },
  { key: "ruecklageVerwendung", label: "Erwartete Rücklagenverwendung (abziehbar)", gruppe: "E", typ: "geld", einheit: "€/Jahr" },
  // F) WEG
  { key: "erhaltungsruecklageHoehe", label: "Erhaltungsrücklage (anteilig)", gruppe: "F", typ: "geld", einheit: "€" },
  { key: "miteigentumsanteil", label: "Miteigentumsanteil", gruppe: "F", typ: "text", einheit: "z. B. 45/1000" },
  { key: "protokolleGeprueft", label: "Protokolle der letzten 3 Jahre geprüft", gruppe: "F", typ: "janein" },
  { key: "sonderumlagenGeplant", label: "Geplante Sonderumlagen (anteilig)", gruppe: "F", typ: "geld", einheit: "€" },
  { key: "teilungserklaerungGeprueft", label: "Teilungserklärung geprüft", gruppe: "F", typ: "janein" },
  { key: "wegNotizen", label: "Notizen WEG", gruppe: "F", typ: "langtext" },
  // H) Steuer
  { key: "gebaeudeAnteil", label: "Gebäudeanteil", gruppe: "H", typ: "prozent", hilfe: "BMF-Arbeitshilfe Kaufpreisaufteilung oder Bodenrichtwert × Grundstücksanteil" },
  { key: "afaSatz", label: "AfA-Satz", gruppe: "H", typ: "prozent", hilfe: "wird aus dem Baujahr vorbelegt (config/recht.json)" },
  { key: "sonderAfaSatz", label: "Sonder-AfA-Satz", gruppe: "H", typ: "prozent" },
  { key: "sonderAfaJahre", label: "Sonder-AfA Jahre", gruppe: "H", typ: "zahl" },
  { key: "moebelNutzungsdauer", label: "Möbel-Nutzungsdauer", gruppe: "H", typ: "zahl", einheit: "Jahre" },
  { key: "grenzsteuersatz", label: "Grenzsteuersatz", gruppe: "H", typ: "prozent", hilfe: "leer = Wert aus dem Profil" },
  // I) Standort
  { key: "einwohnerentwicklung", label: "Einwohnerentwicklung", gruppe: "I", typ: "auswahl", optionen: NOTEN },
  { key: "arbeitslosigkeit", label: "Arbeitslosigkeit", gruppe: "I", typ: "auswahl", optionen: NOTEN },
  { key: "leerstand", label: "Leerstand am Ort", gruppe: "I", typ: "auswahl", optionen: NOTEN },
  { key: "kaufkraft", label: "Kaufkraft", gruppe: "I", typ: "auswahl", optionen: NOTEN },
  { key: "arbeitgeber", label: "Arbeitgeber", gruppe: "I", typ: "auswahl", optionen: NOTEN },
  { key: "hochschule", label: "Hochschule", gruppe: "I", typ: "auswahl", optionen: NOTEN },
  { key: "oepnv", label: "ÖPNV", gruppe: "I", typ: "auswahl", optionen: NOTEN },
  { key: "laerm", label: "Lärm (gut = leise)", gruppe: "I", typ: "auswahl", optionen: NOTEN },
  { key: "mikrolage", label: "Mikrolage", gruppe: "I", typ: "auswahl", optionen: NOTEN },
  { key: "hochwasserRisiko", label: "Hochwasserrisiko", gruppe: "I", typ: "auswahl", optionen: ["gering", "mittel", "hoch"], hilfe: "Hochwassergefahrenkarten des Landes" },
  { key: "standortNotizen", label: "Notizen Standort", gruppe: "I", typ: "langtext" },
  // Prognose
  { key: "mietsteigerung", label: "Mietsteigerung p. a.", gruppe: "P", typ: "prozent" },
  { key: "kostensteigerung", label: "Kostensteigerung p. a.", gruppe: "P", typ: "prozent" },
  { key: "wertsteigerung", label: "Wertsteigerung p. a.", gruppe: "P", typ: "prozent" },
  { key: "verkaufskosten", label: "Verkaufskosten", gruppe: "P", typ: "prozent" },
  { key: "eigenkapital", label: "Eingesetztes Eigenkapital (dieses Objekt)", gruppe: "P", typ: "geld", einheit: "€" },
];

export const FELD = Object.fromEntries(FELDER.map((f) => [f.key, f])) as Record<string, FeldDef>;
export const STANDORT_KEYS = ["einwohnerentwicklung", "arbeitslosigkeit", "leerstand", "kaufkraft", "arbeitgeber", "hochschule", "oepnv", "laerm", "mikrolage"];

export interface FeldWert {
  value: string | null;
  quelle: string;
  datum: string;
  status: DatenStatus;
}
export type FeldMap = Record<string, FeldWert>;

export const leer = (): FeldWert => ({ value: null, quelle: "", datum: "", status: "fehlt" });
