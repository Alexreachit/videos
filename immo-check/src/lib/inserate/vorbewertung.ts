/**
 * Vorbewertung eines Inserats aus der Suchauftrags-Mail.
 * Fehlende Werte (Miete, Hausgeld) werden NUR aus den eigenen Schätzwerten des Nutzers ergänzt
 * (Profil: Ortsmieten €/m², Hausgeld-Schätzung €/m²) und bleiben sichtbar als "geschätzt" markiert.
 */
import { d } from "../calc/decimal";
import { kennzahlen } from "../calc/kennzahlen";
import { mitZielMietausfall } from "../calc/ziele";
import type { BewertungsConfig } from "../calc/bewertung";
import type { FeldMap, FeldWert } from "../felder";
import { analysiere } from "../analyse";
import { bundeslandAusPlz } from "../import/expose";
import { startFelder, startDarlehen, heuteIso, profilWert } from "../mapping";

export const HAUSGELD_KEY = "inserateHausgeldQm";
export const ORTSMIETE_PREFIX = "ortsmiete:";

export interface InseratDaten {
  titel: string; portal: string; url: string; kaufpreis: string | null; wohnflaeche: string | null;
  zimmer: string | null; kaltmiete: string | null; plz: string | null; ort: string | null; mailDatum?: string | null;
}

export interface Vorbewertung {
  preisProQm: number | null;
  mieteQuelle: "Mail" | "Ortsmiete (geschätzt)" | null;
  mieteMonat: number | null;
  bruttorendite: number | null;
  faktor: number | null;
  cfMonatZiel: number | null; // Cashflow vor Steuern/Monat bei Ziel-Leerstand
  zielpreis: number | null;
  ampel: "gruen" | "gelb" | "rot" | null;
  score: number | null;
  fehlt: string[];
}

export function ortsmieten(profil: FeldMap): { ort: string; wert: string }[] {
  return Object.entries(profil)
    .filter(([k, v]) => k.startsWith(ORTSMIETE_PREFIX) && v.value)
    .map(([k, v]) => ({ ort: k.slice(ORTSMIETE_PREFIX.length), wert: v.value as string }));
}

export function ortsmieteFuer(profil: FeldMap, ort: string | null): { ort: string; wert: string } | null {
  if (!ort) return null;
  const o = ort.toLowerCase();
  return ortsmieten(profil).find((m) => o.startsWith(m.ort.toLowerCase()) || o.includes(m.ort.toLowerCase())) ?? null;
}

const fw = (value: string | null, status: FeldWert["status"], quelle: string): FeldWert => ({ value, status: value === null ? "fehlt" : status, quelle, datum: heuteIso() });

/** Felder für ein Objekt aus einem Inserat (auch für "Übernehmen"). */
export function felderAusInserat(i: InseratDaten, profil: FeldMap): FeldMap {
  const q = `Suchauftrag-Mail ${i.portal}${i.mailDatum ? ` vom ${i.mailDatum.slice(0, 10)}` : ""}${i.url ? ` – ${i.url}` : ""}`;
  const f: FeldMap = { ...startFelder(profil) };
  f.kaufpreis = fw(i.kaufpreis, "belegt", q);
  f.wohnflaeche = fw(i.wohnflaeche, "belegt", q);
  if (i.zimmer) f.zimmer = fw(i.zimmer, "belegt", q);
  if (i.plz) f.plz = fw(i.plz, "belegt", q);
  if (i.ort) f.ort = fw(i.ort, "belegt", q);
  f.objektart = fw("ETW", "geschätzt", "Suchauftrag (Annahme ETW)");
  const land = i.plz ? bundeslandAusPlz(i.plz) : null;
  if (land) f.bundesland = fw(land, "geschätzt", `aus PLZ ${i.plz} abgeleitet`);
  if (i.kaltmiete) f.kaltmieteIst = fw(i.kaltmiete, "belegt", q);
  else {
    const om = ortsmieteFuer(profil, i.ort);
    if (om && i.wohnflaeche) f.kaltmieteIst = fw(d(om.wert).times(d(i.wohnflaeche)).toDecimalPlaces(2).toString(), "geschätzt", `Schätzung: ${i.wohnflaeche} m² × eigene Ortsmiete ${om.ort} ${om.wert} €/m² (Profil)`);
  }
  const hg = profilWert(profil, HAUSGELD_KEY);
  if (hg && i.wohnflaeche) f.hausgeldNichtUmlagefaehig = fw(d(hg).times(d(i.wohnflaeche)).toDecimalPlaces(2).toString(), "geschätzt", `Schätzung: ${i.wohnflaeche} m² × eigene Hausgeld-Schätzung ${hg} €/m² (Profil)`);
  return f;
}

const zahl = (x: { toNumber(): number } | null | undefined) => (x ? x.toNumber() : null);

export function vorbewerten(i: InseratDaten, profil: FeldMap, config: BewertungsConfig): Vorbewertung {
  const fehlt: string[] = [];
  if (!i.kaufpreis) fehlt.push("Kaufpreis");
  if (!i.wohnflaeche) fehlt.push("Wohnfläche");
  const preisProQm = i.kaufpreis && i.wohnflaeche && Number(i.wohnflaeche) > 0 ? d(i.kaufpreis).div(i.wohnflaeche).toNumber() : null;
  const felder = felderAusInserat(i, profil);
  const miete = felder.kaltmieteIst?.value ?? null;
  const mieteQuelle = i.kaltmiete ? "Mail" : miete ? "Ortsmiete (geschätzt)" : null;
  if (!miete) fehlt.push(i.ort ? `Miete (keine Ortsmiete für „${i.ort}“ im Profil)` : "Miete (Ort unbekannt)");
  if (!felder.hausgeldNichtUmlagefaehig?.value) fehlt.push("Hausgeld (keine Hausgeld-Schätzung im Profil)");
  const leer: Vorbewertung = { preisProQm, mieteQuelle, mieteMonat: miete ? Number(miete) : null, bruttorendite: null, faktor: null, cfMonatZiel: null, zielpreis: null, ampel: null, score: null, fehlt };
  if (!i.kaufpreis || !miete) return leer;
  const jahresmiete = d(miete).times(12);
  leer.bruttorendite = jahresmiete.div(i.kaufpreis).toNumber();
  leer.faktor = d(i.kaufpreis).div(jahresmiete).toNumber();
  if (!felder.hausgeldNichtUmlagefaehig?.value || !felder.bundesland?.value) {
    if (!felder.bundesland?.value) fehlt.push("Bundesland (PLZ unbekannt)");
    return leer;
  }
  const a = analysiere(felder, [startDarlehen(profil)], profil, config);
  const cf = kennzahlen(mitZielMietausfall(a.kx.input, a.kx.ziele)).k.cashflowVorSteuernMonat?.wert ?? null;
  return { ...leer, cfMonatZiel: zahl(cf), zielpreis: zahl(a.bew.zielpreis), ampel: a.bew.ampel, score: a.bew.score };
}
