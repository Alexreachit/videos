import { describe, it, expect } from "vitest";
import { demoObjekte } from "@/lib/demo";
import { startProfil, BEWERTUNG_DEFAULT } from "@/lib/mapping";
import { analysiere } from "@/lib/analyse";
import { fmtEuro } from "@/lib/format";

describe("Demo-Objekte laufen vollständig durch", () => {
  const profil = startProfil();
  for (const o of demoObjekte(profil)) {
    it(o.name, () => {
      expect(o.name.startsWith("DEMO")).toBe(true);
      const a = analysiere(o.felder, o.darlehen, profil, BEWERTUNG_DEFAULT);
      console.log(o.name, a.bew.ampel, a.bew.score, fmtEuro(a.kz.basis.cashflowVorSteuern.div(12)), "Ziel", a.bew.zielpreis && fmtEuro(a.bew.zielpreis, 0), a.bew.ko, a.bew.begruendung, a.bew.fehlendePflichtfelder);
      expect(a.kz.basis.kaufpreis.gt(0)).toBe(true);
      expect(a.bew.score).toBeGreaterThan(0);
    });
  }
});
