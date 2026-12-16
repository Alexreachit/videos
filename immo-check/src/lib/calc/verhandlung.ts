import { d, Decimal, div } from "./decimal";
import { basisBerechnen } from "./kennzahlen";
import { maxKaufpreise, type Ziele } from "./ziele";
import type { AnalyseInput } from "./types";
import type { Merkmale } from "./bewertung";
import { fmtEuro, fmtPct, fmtNum } from "../format";

export interface VerhandlungsDaten {
  vergleichspreisProQm?: Decimal.Value | null;
  erhaltungsruecklageHoehe?: Decimal.Value | null;
  heizungsart?: string | null;
  baujahr?: number | null;
}

export interface Verhandlung {
  zielpreis: Decimal | null;
  einstiegsangebot: Decimal | null;
  abschlag: Decimal | null;
  argumente: { text: string; gewicht: "stark" | "mittel" | "schwach" }[];
}

/** Zielpreis aus den Zielen und Argumente ausschließlich aus vorhandenen Daten. */
export function verhandlung(input: AnalyseInput, ziele: Ziele, m: Merkmale, v: VerhandlungsDaten, heute = new Date()): Verhandlung {
  const b = basisBerechnen(input);
  const { zielpreis } = maxKaufpreise(input, ziele);
  const args: Verhandlung["argumente"] = [];
  const fl = input.wohnflaeche ? d(input.wohnflaeche) : null;
  if (zielpreis && zielpreis.lt(b.kaufpreis)) {
    args.push({ gewicht: "stark", text: `Bei ${fmtEuro(b.kaufpreis, 0)} wird das Renditeziel verfehlt; tragfähig sind maximal ${fmtEuro(zielpreis, 0)}.` });
  }
  const faktor = div(b.kaufpreis, b.jahresmiete);
  if (faktor && faktor.gt(22)) args.push({ gewicht: "mittel", text: `Kaufpreisfaktor ${fmtNum(faktor)} – entspricht nur ${fmtPct(d(1).div(faktor))} Bruttorendite.` });
  if (v.vergleichspreisProQm && fl) {
    const qm = b.kaufpreis.div(fl);
    if (qm.gt(d(v.vergleichspreisProQm))) args.push({ gewicht: "stark", text: `Preis ${fmtEuro(qm, 0)}/m² liegt über dem Vergleichswert ${fmtEuro(v.vergleichspreisProQm, 0)}/m².` });
  }
  if (m.energieKlasse && ["F", "G", "H"].includes(m.energieKlasse.toUpperCase()))
    args.push({ gewicht: "stark", text: `Energieklasse ${m.energieKlasse}: absehbare Sanierungskosten und geringere Vermietbarkeit.` });
  else if (m.energieKlasse && ["D", "E"].includes(m.energieKlasse.toUpperCase()))
    args.push({ gewicht: "mittel", text: `Energieklasse ${m.energieKlasse}: mittelfristig energetischer Modernisierungsbedarf.` });
  if (m.heizungBaujahr && heute.getFullYear() - m.heizungBaujahr >= 20)
    args.push({ gewicht: "mittel", text: `Heizung ist ${heute.getFullYear() - m.heizungBaujahr} Jahre alt – Austausch absehbar.` });
  if (v.erhaltungsruecklageHoehe !== null && v.erhaltungsruecklageHoehe !== undefined && fl) {
    const proQm = d(v.erhaltungsruecklageHoehe).div(fl);
    if (proQm.lt(30)) args.push({ gewicht: "mittel", text: `Anteilige Erhaltungsrücklage nur ${fmtEuro(proQm)}/m² – Risiko von Sonderumlagen.` });
  }
  if (m.sonderumlageGeplant && d(m.sonderumlageGeplant).gt(0))
    args.push({ gewicht: "stark", text: `Geplante Sonderumlage ${fmtEuro(m.sonderumlageGeplant, 0)} – sollte vom Preis abgezogen werden.` });
  if (m.zustand && ["schlecht", "sehr schlecht"].includes(m.zustand)) args.push({ gewicht: "mittel", text: `Zustand ${m.zustand}: Renovierungsbedarf.` });
  if (m.marktmieteMonat && d(m.marktmieteMonat).lt(d(input.kaltmieteMonat)))
    args.push({ gewicht: "mittel", text: `Ist-Miete liegt über Marktmiete (${fmtEuro(m.marktmieteMonat)}) – Risiko bei Mieterwechsel.` });
  if (d(input.sanierung).gt(0)) args.push({ gewicht: "schwach", text: `Sanierungsbedarf ${fmtEuro(input.sanierung, 0)} laut Kalkulation.` });
  const abschlag = zielpreis ? div(b.kaufpreis.minus(zielpreis), b.kaufpreis) : null;
  // Einstieg ca. 5 % unter Zielpreis, um Verhandlungsspielraum zu haben
  const einstiegsangebot = zielpreis ? zielpreis.times("0.95").div(1000).floor().times(1000) : null;
  return { zielpreis, einstiegsangebot, abschlag, argumente: args };
}
