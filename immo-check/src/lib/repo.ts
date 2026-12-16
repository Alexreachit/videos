import "server-only";
import { PrismaClient } from "@prisma/client";
import { d } from "./calc/decimal";
import type { DatenStatus } from "./calc/types";
import type { BewertungsConfig } from "./calc/bewertung";
import { FELD, type FeldMap } from "./felder";
import { startProfil, startFelder, startDarlehen, BEWERTUNG_DEFAULT, type DarlehenPlain } from "./mapping";

const g = globalThis as unknown as { prisma?: PrismaClient };
export const prisma = g.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== "production") g.prisma = prisma;

export interface ProfilPlain { felder: FeldMap; config: BewertungsConfig }
export interface ObjektPlain {
  id: string; name: string; status: string; isDemo: boolean; notiz: string;
  felder: FeldMap; darlehen: DarlehenPlain[]; createdAt: string; updatedAt: string;
}

export async function getProfil(): Promise<ProfilPlain> {
  let p = await prisma.profile.findUnique({ where: { id: 1 } });
  if (!p) p = await prisma.profile.create({ data: { id: 1, felder: JSON.stringify(startProfil()), gewichte: JSON.stringify(BEWERTUNG_DEFAULT) } });
  const cfg = { ...BEWERTUNG_DEFAULT, ...(JSON.parse(p.gewichte) as Partial<BewertungsConfig>) };
  return { felder: JSON.parse(p.felder), config: cfg };
}

export async function saveProfil(p: ProfilPlain) {
  await prisma.profile.upsert({
    where: { id: 1 },
    update: { felder: JSON.stringify(p.felder), gewichte: JSON.stringify(p.config) },
    create: { id: 1, felder: JSON.stringify(p.felder), gewichte: JSON.stringify(p.config) },
  });
}

const toCent = (euro: string | null) => (euro === null || euro === "" ? null : d(euro).times(100).round().toNumber());
const fromCent = (c: number | null) => (c === null ? null : d(c).div(100).toString());

type LoanRow = Awaited<ReturnType<typeof prisma.loan.findMany>>[number];
export const loanToPlain = (l: LoanRow): DarlehenPlain => ({
  id: l.id, name: l.name, typ: l.typ as DarlehenPlain["typ"], rest: l.rest, betrag: fromCent(l.betragCent),
  sollzins: l.sollzins, tilgung: l.tilgung, zinsbindungJahre: l.zinsbindungJahre, anschlusszins: l.anschlusszins,
  sondertilgung: fromCent(l.sondertilgungCent), tilgungsfreiMonate: l.tilgungsfreiMonate, quelle: l.quelle, status: l.status as DatenStatus,
});

export async function listObjekte(): Promise<ObjektPlain[]> {
  const rows = await prisma.property.findMany({ include: { dataPoints: true, loans: { orderBy: { position: "asc" } } }, orderBy: { updatedAt: "desc" } });
  return rows.map(toPlain);
}

export async function getObjekt(id: string): Promise<ObjektPlain | null> {
  const r = await prisma.property.findUnique({ where: { id }, include: { dataPoints: true, loans: { orderBy: { position: "asc" } } } });
  return r ? toPlain(r) : null;
}

function toPlain(r: { id: string; name: string; status: string; isDemo: boolean; notiz: string; createdAt: Date; updatedAt: Date; dataPoints: { key: string; value: string | null; quelle: string; datum: string; status: string }[]; loans: LoanRow[] }): ObjektPlain {
  const felder: FeldMap = {};
  for (const dp of r.dataPoints) felder[dp.key] = { value: dp.value, quelle: dp.quelle, datum: dp.datum, status: dp.status as DatenStatus };
  return { id: r.id, name: r.name, status: r.status, isDemo: r.isDemo, notiz: r.notiz, felder, darlehen: r.loans.map(loanToPlain), createdAt: r.createdAt.toISOString(), updatedAt: r.updatedAt.toISOString() };
}

export async function speichereObjekt(o: { id?: string; name: string; status?: string; isDemo?: boolean; notiz?: string; felder: FeldMap; darlehen: DarlehenPlain[] }): Promise<string> {
  const unbekannt = Object.keys(o.felder).filter((k) => !FELD[k]);
  if (unbekannt.length) throw new Error(`Unbekannte Felder: ${unbekannt.join(", ")}`);
  return prisma.$transaction(async (tx) => {
    const base = { name: o.name.trim() || "Ohne Namen", status: o.status ?? "gefunden", isDemo: o.isDemo ?? false, notiz: o.notiz ?? "" };
    const p = o.id ? await tx.property.update({ where: { id: o.id }, data: base }) : await tx.property.create({ data: base });
    await tx.dataPoint.deleteMany({ where: { propertyId: p.id } });
    await tx.dataPoint.createMany({
      data: Object.entries(o.felder).map(([key, f]) => ({ propertyId: p.id, key, value: f.value, quelle: f.quelle ?? "", datum: f.datum ?? "", status: f.status })),
    });
    await tx.loan.deleteMany({ where: { propertyId: p.id } });
    await tx.loan.createMany({
      data: o.darlehen.map((l, i) => ({
        propertyId: p.id, position: i, name: l.name, typ: l.typ, rest: l.rest, betragCent: l.rest ? null : toCent(l.betrag),
        sollzins: l.sollzins, tilgung: l.tilgung, zinsbindungJahre: l.zinsbindungJahre, anschlusszins: l.anschlusszins || null,
        sondertilgungCent: toCent(l.sondertilgung), tilgungsfreiMonate: l.tilgungsfreiMonate, quelle: l.quelle, status: l.status,
      })),
    });
    return p.id;
  });
}

export async function neuesObjektVorlage(): Promise<{ felder: FeldMap; darlehen: DarlehenPlain[] }> {
  const prof = await getProfil();
  return { felder: startFelder(prof.felder), darlehen: [startDarlehen(prof.felder)] };
}
