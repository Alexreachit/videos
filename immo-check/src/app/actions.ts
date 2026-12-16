"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma, speichereObjekt, saveProfil, getProfil, neuesObjektVorlage } from "@/lib/repo";
import { FELD, KAUFSTATUS, type FeldMap } from "@/lib/felder";
import type { DarlehenPlain } from "@/lib/mapping";
import type { BewertungsConfig } from "@/lib/calc/bewertung";
import { parseDe, istDezimal } from "@/lib/format";
import Decimal from "decimal.js";
import checklisten from "../../config/checklisten.json";

const dezimal = z.string().refine(istDezimal, "keine gültige Dezimalzahl");
const feldWert = z.object({
  value: z.string().nullable(),
  quelle: z.string().max(500),
  datum: z.string().max(20),
  status: z.enum(["belegt", "geschätzt", "fehlt"]),
});
const darlehenSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1).max(100),
  typ: z.enum(["bank", "kfw", "sonstig"]),
  rest: z.boolean(),
  betrag: dezimal.nullable(),
  sollzins: dezimal,
  tilgung: dezimal,
  zinsbindungJahre: z.number().int().min(0).max(40),
  anschlusszins: dezimal.nullable(),
  sondertilgung: dezimal.nullable(),
  tilgungsfreiMonate: z.number().int().min(0).max(120),
  quelle: z.string().max(500),
  status: z.enum(["belegt", "geschätzt", "fehlt"]),
});

/** prüft Feldwerte je Typ (Zahlen müssen gültige Dezimalzahlen sein) */
function pruefeFelder(f: FeldMap): string[] {
  const fehler: string[] = [];
  for (const [k, v] of Object.entries(f)) {
    const def = FELD[k];
    if (!def) { fehler.push(`Unbekanntes Feld ${k}`); continue; }
    if (!feldWert.safeParse(v).success) { fehler.push(`${def.label}: ungültig`); continue; }
    if (v.value === null || v.value === "") continue;
    if (["geld", "prozent", "zahl", "jahr"].includes(def.typ) && !istDezimal(v.value)) fehler.push(`${def.label}: keine Zahl`);
    if (def.typ === "prozent" && (Number(v.value) < -1 || Number(v.value) > 1)) fehler.push(`${def.label}: Prozent außerhalb −100…100 %`);
    if (["geld", "zahl"].includes(def.typ) && Number(v.value) < 0 && k !== "sonstigeKaufkosten") fehler.push(`${def.label}: darf nicht negativ sein`);
    if (def.typ === "jahr" && (Number(v.value) < 1700 || Number(v.value) > 2100)) fehler.push(`${def.label}: unplausibles Jahr`);
    if (def.typ === "auswahl" && def.optionen && !def.optionen.includes(v.value)) fehler.push(`${def.label}: ungültige Auswahl`);
  }
  return fehler;
}

export type Ergebnis = { ok: true; id?: string } | { ok: false; fehler: string[] };

export async function objektSpeichern(o: { id?: string; name: string; status: string; notiz: string; isDemo?: boolean; felder: FeldMap; darlehen: DarlehenPlain[] }): Promise<Ergebnis> {
  const fehler = pruefeFelder(o.felder);
  const dl = z.array(darlehenSchema).safeParse(o.darlehen);
  if (!dl.success) fehler.push(...dl.error.issues.map((i) => `Darlehen ${i.path.join(".")}: ${i.message}`));
  if (!(KAUFSTATUS as readonly string[]).includes(o.status)) fehler.push("Ungültiger Kaufstatus");
  if (fehler.length) return { ok: false, fehler };
  const id = await speichereObjekt(o);
  revalidatePath("/");
  revalidatePath(`/objekt/${id}`);
  return { ok: true, id };
}

export async function objektAusSchnellcheck(name: string, werte: FeldMap, zins: string | null): Promise<Ergebnis> {
  const v = await neuesObjektVorlage();
  const felder = { ...v.felder, ...werte };
  const darlehen = v.darlehen.map((x) => (zins ? { ...x, sollzins: zins, quelle: "Schnellcheck-Eingabe", status: "belegt" as const } : x));
  return objektSpeichern({ name, status: "gefunden", notiz: "", felder, darlehen });
}

export async function statusSetzen(id: string, status: string) {
  if (!(KAUFSTATUS as readonly string[]).includes(status)) return;
  await prisma.property.update({ where: { id }, data: { status } });
  revalidatePath("/");
}

export async function objektLoeschen(id: string) {
  await prisma.property.delete({ where: { id } });
  revalidatePath("/");
}

export async function objektDuplizieren(id: string): Promise<Ergebnis> {
  const p = await prisma.property.findUnique({ where: { id }, include: { dataPoints: true, loans: true } });
  if (!p) return { ok: false, fehler: ["nicht gefunden"] };
  const n = await prisma.property.create({
    data: {
      name: `${p.name} (Kopie)`, status: "gefunden", isDemo: false, notiz: p.notiz,
      dataPoints: { create: p.dataPoints.map(({ key, value, quelle, datum, status }) => ({ key, value, quelle, datum, status })) },
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      loans: { create: p.loans.map(({ id: _i, propertyId: _p, ...l }) => l) },
    },
  });
  revalidatePath("/");
  return { ok: true, id: n.id };
}

export async function profilSpeichern(felder: FeldMap, config: BewertungsConfig): Promise<Ergebnis> {
  const fehler: string[] = [];
  for (const [k, v] of Object.entries(felder)) if (!feldWert.safeParse(v).success) fehler.push(`${k}: ungültig`);
  const g = Object.values(config.gewichte);
  if (g.some((x) => typeof x !== "number" || x < 0 || x > 100)) fehler.push("Gewichte müssen zwischen 0 und 100 liegen");
  if (fehler.length) return { ok: false, fehler };
  const alt = await getProfil();
  await saveProfil({ felder: { ...alt.felder, ...felder }, config });
  revalidatePath("/", "layout");
  return { ok: true };
}

// ---------- Checklisten

export async function checklisteAnlegen(propertyId: string, typ: "besichtigung" | "unterlagen" | "notar") {
  const vorhanden = await prisma.checklistItem.count({ where: { propertyId, typ } });
  if (vorhanden) return;
  await prisma.checklistItem.createMany({ data: checklisten[typ].map((text, position) => ({ propertyId, typ, text, position })) });
  revalidatePath(`/objekt/${propertyId}`);
}
export async function checklistePunkt(id: string, p: { erledigt?: boolean; notiz?: string }) {
  await prisma.checklistItem.update({ where: { id }, data: { erledigt: p.erledigt, notiz: p.notiz?.slice(0, 1000) } });
}
export async function checklisteNeu(propertyId: string, typ: string, text: string) {
  if (!text.trim()) return;
  const max = await prisma.checklistItem.count({ where: { propertyId, typ } });
  await prisma.checklistItem.create({ data: { propertyId, typ, text: text.trim().slice(0, 300), position: max } });
  revalidatePath(`/objekt/${propertyId}`);
}

// ---------- Nach dem Kauf (Ist-Werte)
export async function istSpeichern(propertyId: string, monat: string, miete: string | null, kosten: string | null, notiz: string): Promise<Ergebnis> {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(monat)) return { ok: false, fehler: ["Monat im Format JJJJ-MM"] };
  const cent = (v: string | null) => { const p = v === null || v === "" ? "0" : istDezimal(v) ? v : parseDe(v); return p === null ? NaN : new Decimal(p).times(100).round().toNumber(); };
  const m = cent(miete), k = cent(kosten);
  if (Number.isNaN(m) || Number.isNaN(k)) return { ok: false, fehler: ["Ungültiger Betrag"] };
  await prisma.actual.upsert({ where: { propertyId_monat: { propertyId, monat } }, update: { mieteCent: m, kostenCent: k, notiz }, create: { propertyId, monat, mieteCent: m, kostenCent: k, notiz } });
  revalidatePath(`/objekt/${propertyId}`);
  return { ok: true };
}
export async function istLoeschen(id: string, propertyId: string) {
  await prisma.actual.delete({ where: { id } });
  revalidatePath(`/objekt/${propertyId}`);
}

// ---------- Demo-Daten
export async function demoLaden(): Promise<Ergebnis> {
  const { demoObjekte } = await import("@/lib/demo");
  const prof = await getProfil();
  await prisma.property.deleteMany({ where: { isDemo: true } });
  for (const o of demoObjekte(prof.felder)) await speichereObjekt({ ...o, isDemo: true });
  revalidatePath("/");
  return { ok: true };
}
export async function demoEntfernen() {
  await prisma.property.deleteMany({ where: { isDemo: true } });
  revalidatePath("/");
}

// ---------- Import
export async function objektAusImport(name: string, werte: FeldMap, text: string, dateiname: string, funde: unknown): Promise<Ergebnis> {
  const v = await neuesObjektVorlage();
  const r = await objektSpeichern({ name, status: "gefunden", notiz: "", felder: { ...v.felder, ...werte }, darlehen: v.darlehen });
  if (r.ok && r.id) await prisma.document.create({ data: { propertyId: r.id, art: dateiname ? "pdf" : "text", dateiname, text: text.slice(0, 200_000), extrahiert: JSON.stringify(funde) } });
  return r;
}

// ---------- Datensicherung einspielen
const sicherungSchema = z.object({
  app: z.literal("immo-check"),
  version: z.number(),
  profil: z.object({ felder: z.string(), gewichte: z.string() }).nullable(),
  properties: z.array(z.object({
    id: z.string(), name: z.string(), status: z.string(), isDemo: z.boolean(), notiz: z.string(),
    dataPoints: z.array(z.object({ key: z.string(), value: z.string().nullable(), quelle: z.string(), datum: z.string(), status: z.string() })),
    loans: z.array(z.record(z.string(), z.unknown())),
    scenarios: z.array(z.object({ name: z.string(), params: z.string() })).default([]),
    checklist: z.array(z.object({ typ: z.string(), position: z.number(), text: z.string(), erledigt: z.boolean(), notiz: z.string() })).default([]),
    documents: z.array(z.object({ art: z.string(), dateiname: z.string(), text: z.string(), extrahiert: z.string() })).default([]),
    actuals: z.array(z.object({ monat: z.string(), mieteCent: z.number(), kostenCent: z.number(), notiz: z.string() })).default([]),
  })),
});

export async function sicherungEinspielen(json: string, modus: "ersetzen" | "ergaenzen"): Promise<Ergebnis> {
  let roh: unknown;
  try { roh = JSON.parse(json); } catch { return { ok: false, fehler: ["Keine gültige JSON-Datei"] }; }
  const s = sicherungSchema.safeParse(roh);
  if (!s.success) return { ok: false, fehler: s.error.issues.slice(0, 5).map((i) => `${i.path.join(".")}: ${i.message}`) };
  const d = s.data;
  await prisma.$transaction(async (tx) => {
    if (modus === "ersetzen") {
      await tx.property.deleteMany({});
      if (d.profil) await tx.profile.upsert({ where: { id: 1 }, update: { felder: d.profil.felder, gewichte: d.profil.gewichte }, create: { id: 1, felder: d.profil.felder, gewichte: d.profil.gewichte } });
    }
    for (const p of d.properties) {
      await tx.property.create({
        data: {
          name: p.name, status: p.status, isDemo: p.isDemo, notiz: p.notiz,
          dataPoints: { create: p.dataPoints.map(({ key, value, quelle, datum, status }) => ({ key, value, quelle, datum, status })) },
          loans: { create: p.loans.map((l) => ({
            position: Number(l.position ?? 0), name: String(l.name), typ: String(l.typ ?? "bank"), rest: Boolean(l.rest),
            betragCent: l.betragCent === null || l.betragCent === undefined ? null : Number(l.betragCent), sollzins: String(l.sollzins), tilgung: String(l.tilgung),
            zinsbindungJahre: Number(l.zinsbindungJahre), anschlusszins: l.anschlusszins ? String(l.anschlusszins) : null,
            sondertilgungCent: l.sondertilgungCent === null || l.sondertilgungCent === undefined ? null : Number(l.sondertilgungCent),
            tilgungsfreiMonate: Number(l.tilgungsfreiMonate ?? 0), quelle: String(l.quelle ?? ""), status: String(l.status ?? "geschätzt"),
          })) },
          scenarios: { create: p.scenarios.map(({ name, params }) => ({ name, params })) },
          checklist: { create: p.checklist.map(({ typ, position, text, erledigt, notiz }) => ({ typ, position, text, erledigt, notiz })) },
          documents: { create: p.documents.map(({ art, dateiname, text, extrahiert }) => ({ art, dateiname, text, extrahiert })) },
          actuals: { create: p.actuals.map(({ monat, mieteCent, kostenCent, notiz }) => ({ monat, mieteCent, kostenCent, notiz })) },
        },
      });
    }
  });
  revalidatePath("/", "layout");
  return { ok: true };
}
