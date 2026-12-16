/** Lädt die 3 DEMO-Objekte (ersetzt vorhandene Demo-Objekte, echte Objekte bleiben unberührt). */
import { PrismaClient } from "@prisma/client";
import { demoObjekte } from "../src/lib/demo";
import { startProfil, BEWERTUNG_DEFAULT } from "../src/lib/mapping";

const prisma = new PrismaClient();
async function main() {
  let p = await prisma.profile.findUnique({ where: { id: 1 } });
  if (!p) p = await prisma.profile.create({ data: { id: 1, felder: JSON.stringify(startProfil()), gewichte: JSON.stringify(BEWERTUNG_DEFAULT) } });
  await prisma.property.deleteMany({ where: { isDemo: true } });
  for (const o of demoObjekte(JSON.parse(p.felder))) {
    await prisma.property.create({
      data: {
        name: o.name, status: o.status, notiz: o.notiz, isDemo: true,
        dataPoints: { create: Object.entries(o.felder).map(([key, f]) => ({ key, value: f.value, quelle: f.quelle, datum: f.datum, status: f.status })) },
        loans: { create: o.darlehen.map((l, i) => ({ position: i, name: l.name, typ: l.typ, rest: l.rest, betragCent: l.betrag ? Math.round(Number(l.betrag) * 100) : null, sollzins: l.sollzins, tilgung: l.tilgung, zinsbindungJahre: l.zinsbindungJahre, anschlusszins: l.anschlusszins, sondertilgungCent: null, tilgungsfreiMonate: l.tilgungsfreiMonate, quelle: l.quelle, status: l.status })) },
      },
    });
  }
  console.log("3 Demo-Objekte geladen.");
}
main().finally(() => prisma.$disconnect());
