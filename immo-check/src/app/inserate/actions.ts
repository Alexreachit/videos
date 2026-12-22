"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma, getProfil, saveProfil, speichereObjekt } from "@/lib/repo";
import { startDarlehen, heuteIso } from "@/lib/mapping";
import { istDezimal, parseDe } from "@/lib/format";
import { felderAusInserat, HAUSGELD_KEY, ORTSMIETE_PREFIX } from "@/lib/inserate/vorbewertung";
import { postfachAbrufen, mailVerarbeiten } from "@/lib/inserate/abruf";

type Ergebnis = { ok: true; id?: string; info?: string } | { ok: false; fehler: string[] };

export async function inseratUebernehmen(id: string): Promise<Ergebnis> {
  const i = await prisma.inserat.findUnique({ where: { id } });
  if (!i) return { ok: false, fehler: ["Inserat nicht gefunden"] };
  if (i.propertyId && (await prisma.property.findUnique({ where: { id: i.propertyId } }))) return { ok: true, id: i.propertyId };
  const profil = await getProfil();
  const felder = felderAusInserat({ ...i, mailDatum: i.mailDatum?.toISOString() ?? null }, profil.felder);
  const name = [i.ort, i.wohnflaeche ? `${i.wohnflaeche.replace(".", ",")} m²` : null, i.titel].filter(Boolean).join(" – ").slice(0, 120) || "Inserat";
  const pid = await speichereObjekt({ name, status: "gefunden", notiz: `Aus Suchauftrag (${i.portal}): ${i.url}\n${i.ausschnitt}`, felder, darlehen: [startDarlehen(profil.felder)] });
  await prisma.inserat.update({ where: { id }, data: { status: "übernommen", propertyId: pid } });
  revalidatePath("/inserate"); revalidatePath("/");
  return { ok: true, id: pid };
}

export async function inseratStatus(id: string, status: string) {
  if (!["neu", "gemerkt", "verworfen"].includes(status)) return;
  await prisma.inserat.update({ where: { id }, data: { status } });
  revalidatePath("/inserate");
}

export async function verworfeneLoeschen() {
  await prisma.inserat.deleteMany({ where: { status: "verworfen" } });
  revalidatePath("/inserate");
}

export async function jetztAbrufen(): Promise<Ergebnis> {
  const r = await postfachAbrufen(prisma);
  revalidatePath("/inserate");
  if (r.fehler && !r.mails) return { ok: false, fehler: [r.fehler] };
  return { ok: true, info: `${r.mails} Mails gelesen, ${r.gefunden} Inserate erkannt, ${r.neu} neu.${r.fehler ? ` Hinweis: ${r.fehler}` : ""}` };
}

export async function mailEinfuegen(roh: string): Promise<Ergebnis> {
  if (!roh.trim()) return { ok: false, fehler: ["Kein Inhalt"] };
  if (roh.length > 3_000_000) return { ok: false, fehler: ["Zu groß (max. 3 MB)"] };
  try {
    const r = await mailVerarbeiten(prisma, roh);
    await prisma.abrufLauf.create({ data: { quelle: "eingefügt", mails: 1, gefunden: r.gefunden, neu: r.neu } });
    revalidatePath("/inserate");
    if (!r.gefunden) return { ok: false, fehler: ["Keine Inserate erkannt. Am besten die Mail als .eml-Datei speichern und hochladen (enthält die Links zu den Inseraten)."] };
    return { ok: true, info: `${r.gefunden} Inserate erkannt, ${r.neu} neu.` };
  } catch (e) {
    return { ok: false, fehler: [(e as Error).message] };
  }
}

const schaetz = z.object({
  hausgeldQm: z.string(),
  ortsmieten: z.array(z.object({ ort: z.string().trim().min(2).max(60), wert: z.string() })).max(50),
  quelle: z.string().max(300),
});

/** Eigene Schätzwerte für die Vorbewertung (im Profil gespeichert, immer Status "geschätzt"). */
export async function schaetzwerteSpeichern(eingabe: z.infer<typeof schaetz>): Promise<Ergebnis> {
  const p = schaetz.safeParse(eingabe);
  if (!p.success) return { ok: false, fehler: p.error.issues.map((x) => x.message) };
  const fehler: string[] = [];
  const zahl = (s: string, was: string) => {
    if (!s.trim()) return null;
    const v = parseDe(s);
    if (v === null || !istDezimal(v) || Number(v) <= 0 || Number(v) > 100) { fehler.push(`${was}: ungültig (€/m², z. B. 6,50)`); return null; }
    return v;
  };
  const quelle = p.data.quelle.trim() || "eigene Schätzung";
  const profil = await getProfil();
  const felder = Object.fromEntries(Object.entries(profil.felder).filter(([k]) => !k.startsWith(ORTSMIETE_PREFIX)));
  const hg = zahl(p.data.hausgeldQm, "Hausgeld");
  felder[HAUSGELD_KEY] = { value: hg, status: hg ? "geschätzt" : "fehlt", quelle: hg ? quelle : "", datum: heuteIso() };
  for (const m of p.data.ortsmieten) {
    const v = zahl(m.wert, `Miete ${m.ort}`);
    if (v) felder[`${ORTSMIETE_PREFIX}${m.ort}`] = { value: v, status: "geschätzt", quelle, datum: heuteIso() };
  }
  if (fehler.length) return { ok: false, fehler };
  await saveProfil({ felder, config: profil.config });
  revalidatePath("/inserate");
  return { ok: true };
}
