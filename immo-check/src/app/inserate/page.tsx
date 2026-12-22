import { prisma, getProfil } from "@/lib/repo";
import { imapConfig, abrufIntervallMinuten } from "@/lib/inserate/abruf";
import { vorbewerten, ortsmieten, HAUSGELD_KEY } from "@/lib/inserate/vorbewertung";
import { profilWert } from "@/lib/mapping";
import { Inserate, type InseratZeile } from "./Inserate";

export const dynamic = "force-dynamic";

const REGION = ["Leipzig", "Halle", "Jena", "Erfurt", "Gera", "Naumburg", "Zeitz", "Weißenfels"];

export default async function Page() {
  const [rows, profil, laeufe] = await Promise.all([
    prisma.inserat.findMany({ orderBy: { createdAt: "desc" }, take: 1000 }),
    getProfil(),
    prisma.abrufLauf.findMany({ orderBy: { start: "desc" }, take: 5 }),
  ]);
  const zeilen: InseratZeile[] = rows.map((r) => {
    const daten = { ...r, mailDatum: r.mailDatum?.toISOString() ?? null };
    return { id: r.id, titel: r.titel, portal: r.portal, url: r.url, kaufpreis: r.kaufpreis, wohnflaeche: r.wohnflaeche, zimmer: r.zimmer,
      kaltmiete: r.kaltmiete, plz: r.plz, ort: r.ort, ausschnitt: r.ausschnitt, status: r.status, propertyId: r.propertyId,
      eingang: (r.mailDatum ?? r.createdAt).toISOString(), vb: vorbewerten(daten, profil.felder, profil.config) };
  });
  const cfg = imapConfig();
  const vorhanden = ortsmieten(profil.felder);
  const regionOrte = String(profilWert(profil.felder, "region") ?? "").split(/[,;]/).map((s) => s.trim()).filter(Boolean);
  const orte = [...new Set([...(regionOrte.length ? regionOrte : REGION), ...vorhanden.map((m) => m.ort)])];
  const hg = profil.felder[HAUSGELD_KEY];
  return (
    <Inserate
      zeilen={zeilen}
      postfach={cfg ? { user: cfg.user, host: cfg.host, ordner: cfg.ordner, intervall: abrufIntervallMinuten() } : null}
      laeufe={laeufe.map((l) => ({ start: l.start.toISOString(), quelle: l.quelle, mails: l.mails, gefunden: l.gefunden, neu: l.neu, fehler: l.fehler }))}
      schaetz={{ hausgeldQm: hg?.value ?? "", quelle: hg?.quelle ?? "", ortsmieten: orte.map((o) => ({ ort: o, wert: vorhanden.find((m) => m.ort === o)?.wert ?? "" })) }}
    />
  );
}
