import { sicherungErstellen } from "@/lib/export";
export const dynamic = "force-dynamic";
export async function GET() {
  const daten = await sicherungErstellen();
  return new Response(JSON.stringify(daten, null, 2), {
    headers: { "Content-Type": "application/json; charset=utf-8", "Content-Disposition": `attachment; filename="immo-check-sicherung-${new Date().toISOString().slice(0, 10)}.json"` },
  });
}
