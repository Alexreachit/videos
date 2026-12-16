import "server-only";
import { prisma, listObjekte, getProfil } from "./repo";
import { analysiere } from "./analyse";
import { FELDER } from "./felder";
import { verkauf } from "./calc/prognose";

export const SICHERUNG_VERSION = 1;

export async function sicherungErstellen() {
  const [profil, properties] = await Promise.all([
    prisma.profile.findUnique({ where: { id: 1 } }),
    prisma.property.findMany({ include: { dataPoints: true, loans: true, scenarios: true, checklist: true, documents: true, actuals: true } }),
  ]);
  return { app: "immo-check", version: SICHERUNG_VERSION, erstellt: new Date().toISOString(), profil, properties };
}

/** Kennzahlen + alle Felder je Objekt als Tabelle (für CSV und Excel). */
export async function exportTabelle() {
  const [objekte, p] = await Promise.all([listObjekte(), getProfil()]);
  const kopf = ["ID", "Name", "Demo", "Kaufstatus", "Ampel", "Score", "Zielpreis", "Gesamtkosten", "Bruttomietrendite", "Kaufpreisfaktor", "NOI", "Nettomietrendite",
    "Kapitaldienst", "DSCR", "Cashflow vor Steuern Jahr", "Cashflow nach Steuern Jahr", "Steuerliches Ergebnis", "IRR 10 J.", "Vermögenszuwachs 10 J.",
    ...FELDER.flatMap((f) => [f.label, `${f.label} – Status`, `${f.label} – Quelle`])];
  const zeilen = objekte.map((o) => {
    const a = analysiere(o.felder, o.darlehen, p.felder, p.config);
    const k = a.kz.k;
    const v10 = verkauf(a.kx.input, 10);
    const s = (x: { toFixed: (n: number) => string } | null, n = 2) => (x ? x.toFixed(n) : "");
    return [o.id, o.name, o.isDemo ? "DEMO" : "", o.status, a.bew.ampel, String(a.bew.score), s(a.bew.zielpreis), s(a.kz.basis.gesamtkosten),
      s(k.bruttomietrendite.wert, 6), s(k.kaufpreisfaktor.wert), s(a.kz.basis.noi), s(k.nettomietrendite.wert, 6), s(a.kz.basis.kapitaldienst), s(k.dscr.wert, 4),
      s(a.kz.basis.cashflowVorSteuern), s(a.kz.basis.cashflowNachSteuern), s(a.kz.basis.steuerlichesErgebnis), s(v10.irr, 6), s(v10.vermoegenszuwachs),
      ...FELDER.flatMap((f) => [o.felder[f.key]?.value ?? "", o.felder[f.key]?.status ?? "fehlt", o.felder[f.key]?.quelle ?? ""])];
  });
  return { kopf, zeilen };
}
