import ExcelJS from "exceljs";
import { exportTabelle } from "@/lib/export";
import { getProfil, listObjekte } from "@/lib/repo";
import { analysiere } from "@/lib/analyse";
import { prognose } from "@/lib/calc/prognose";
export const dynamic = "force-dynamic";

export async function GET() {
  const { kopf, zeilen } = await exportTabelle();
  const wb = new ExcelJS.Workbook();
  wb.creator = "Immo-Check";
  const ws = wb.addWorksheet("Objekte");
  ws.addRow(kopf).font = { bold: true };
  for (const z of zeilen) ws.addRow(z.map((v) => (/^-?\d+(\.\d+)?$/.test(v) ? Number(v) : v)));
  ws.views = [{ state: "frozen", xSplit: 2, ySplit: 1 }];
  ws.columns.forEach((c) => { c.width = 16; });

  const [objekte, p] = await Promise.all([listObjekte(), getProfil()]);
  const pr = wb.addWorksheet("Prognose");
  pr.addRow(["Objekt", "Jahr", "Miete eff.", "Kosten", "Zinsen", "Tilgung", "AfA", "Steuer", "CF vor Steuern", "CF nach Steuern", "Restschuld", "Wert"]).font = { bold: true };
  for (const o of objekte) {
    const a = analysiere(o.felder, o.darlehen, p.felder, p.config);
    for (const j of prognose(a.kx.input, 30))
      pr.addRow([o.name, j.jahr, ...[j.miete, j.kosten, j.zinsen, j.tilgung, j.afa, j.steuer, j.cashflowVorSteuern, j.cashflowNachSteuern, j.restschuld, j.wert].map((x) => Number(x.toFixed(2)))]);
  }
  pr.getColumn(1).width = 40;
  const hinweis = wb.addWorksheet("Hinweis");
  hinweis.addRow(["Export aus Immo-Check. Ersetzt keine Steuer-, Rechts- oder Finanzberatung. DEMO-Objekte enthalten erfundene Werte."]);
  const buf = await wb.xlsx.writeBuffer();
  return new Response(buf, { headers: { "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "Content-Disposition": `attachment; filename="immo-check-${new Date().toISOString().slice(0, 10)}.xlsx"` } });
}
