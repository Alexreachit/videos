import { kennzahlen } from "./calc/kennzahlen";
import { bewerten } from "./calc/bewertung";
import { breakEvenMiete } from "./calc/ziele";
import type { BewertungsConfig } from "./calc/bewertung";
import { analyseKontext, type DarlehenPlain } from "./mapping";
import type { FeldMap } from "./felder";

/** Komplette Analyse eines Objekts (läuft im Browser und auf dem Server). */
export function analysiere(felder: FeldMap, darlehen: DarlehenPlain[], profil: FeldMap, config: BewertungsConfig) {
  const kx = analyseKontext(felder, darlehen, profil, config);
  const kz = kennzahlen(kx.input);
  const bew = bewerten({ input: kx.input, ziele: kx.ziele, reserve: kx.reserve, config, merkmale: kx.merkmale, datenstatus: kx.datenstatus });
  const breakEven = breakEvenMiete(kx.input);
  return { kx, kz, bew, breakEven };
}
export type Analyse = ReturnType<typeof analysiere>;
