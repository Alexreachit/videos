import { exportTabelle } from "@/lib/export";
export const dynamic = "force-dynamic";
/** CSV für deutsches Excel: Semikolon, Dezimalkomma, UTF-8 mit BOM. */
export async function GET() {
  const { kopf, zeilen } = await exportTabelle();
  const zelle = (v: string) => {
    const deutsch = /^-?\d+(\.\d+)?$/.test(v) ? v.replace(".", ",") : v;
    return /[";\n\r]/.test(deutsch) ? `"${deutsch.replace(/"/g, '""')}"` : deutsch;
  };
  const csv = "﻿" + [kopf, ...zeilen].map((z) => z.map(zelle).join(";")).join("\r\n");
  return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="immo-check-objekte-${new Date().toISOString().slice(0, 10)}.csv"` } });
}
