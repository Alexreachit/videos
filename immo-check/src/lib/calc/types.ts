import type { Decimal, Num } from "./decimal";

export type DatenStatus = "belegt" | "geschätzt" | "fehlt";

export interface Darlehen {
  id?: string;
  name: string;
  /** Betrag in €. Bei `rest: true` wird er automatisch als Restfinanzierung berechnet. */
  betrag?: Num | null;
  rest?: boolean;
  /** Sollzins p. a. als Dezimalzahl (0,04 = 4 %) */
  sollzins: Num;
  /** anfängliche Tilgung p. a. als Dezimalzahl */
  tilgung: Num;
  zinsbindungJahre: number;
  /** Zins nach Ablauf der Zinsbindung; leer = Sollzins */
  anschlusszins?: Num | null;
  /** jährliche Sondertilgung in € (am Jahresende) */
  sondertilgungJahr?: Num | null;
  tilgungsfreiMonate?: number;
  typ?: "bank" | "kfw" | "sonstig";
}

export type Nebenkosten =
  | { art: "einzeln"; grunderwerbsteuerSatz: Num; notarSatz: Num; grundbuchSatz: Num; maklerSatz: Num }
  | { art: "pauschal"; satz: Num };

export interface LaufendeKosten {
  /** nicht umlagefähiges Hausgeld pro Jahr, inkl. WEG-Verwaltung und Zuführung zur Erhaltungsrücklage */
  hausgeldNichtUmlagefaehigJahr: Num;
  /** davon Zuführung zur Erhaltungsrücklage (Cash-Abfluss, steuerlich erst bei Verwendung abziehbar) */
  ruecklageZufuehrungJahr: Num;
  /** geschätzter abziehbarer Anteil aus Verwendung der Rücklage pro Jahr */
  ruecklageVerwendungJahr?: Num;
  mietverwaltungJahr?: Num;
  /** eigene Instandhaltung (Sondereigentum) pro Jahr */
  instandhaltungJahr?: Num;
  /** sonstige nicht umlagefähige Kosten (z. B. Grundsteuer, falls nicht umgelegt) */
  sonstigeJahr?: Num;
  /** umlagefähige Kosten pro Jahr – trägt der Eigentümer bei Leerstand selbst */
  umlagefaehigJahr?: Num;
}

export interface SteuerParameter {
  /** Gebäudeanteil an den Anschaffungskosten (Kaufpreis + Nebenkosten) */
  gebaeudeAnteil: Num;
  afaSatz: Num;
  grenzsteuersatz: Num;
  moebelNutzungsdauerJahre?: number;
  sonderAfaSatz?: Num;
  sonderAfaJahre?: number;
  /** Grenze anschaffungsnahe HK (Standard 0,15) */
  anschaffungsnahGrenze?: Num;
}

export interface PrognoseParameter {
  mietsteigerung: Num;
  kostensteigerung: Num;
  wertsteigerung: Num;
  verkaufskostenQuote: Num;
  /** Startwert der Immobilie; leer = Kaufpreis */
  startwert?: Num | null;
  /** Spekulationsfrist in Jahren (Standard 10) */
  spekulationsfristJahre?: number;
}

export interface AnalyseInput {
  kaufpreis: Num;
  wohnflaeche?: Num | null;
  nebenkosten: Nebenkosten;
  sanierung?: Num;
  moebel?: Num;
  sonstigeKaufkosten?: Num;
  eigenkapital: Num;
  darlehen: Darlehen[];
  kaltmieteMonat: Num;
  stellplatzMonat?: Num;
  mietausfallQuote: Num;
  kosten: LaufendeKosten;
  steuer: SteuerParameter;
  prognose: PrognoseParameter;
  /** 'vereinfacht' = Jahr 1 mit Zins auf volle Anfangsschuld; 'monatlich' = exakter Tilgungsplan */
  zinsModus: "vereinfacht" | "monatlich";
}

export interface TraceWert {
  label: string;
  wert: string;
  einheit?: string;
}

export interface Kennzahl {
  key: string;
  label: string;
  formel: string;
  werte: TraceWert[];
  wert: Decimal | null;
  einheit: "€" | "%" | "x" | "€/m²" | "";
}
