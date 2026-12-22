/**
 * Automatischer Abruf der Suchauftrags-Mails per IMAP (kostenlos, lokal).
 * Zugangsdaten nur in .env (bleiben auf dem eigenen Rechner). Mails werden nur gelesen –
 * nicht gelöscht, nicht verschoben, nicht als gelesen markiert.
 * Bewusst ohne "server-only", damit auch scripts/inserate.ts (tsx) es nutzen kann.
 */
import type { PrismaClient } from "@prisma/client";
import { simpleParser } from "mailparser";
import { suchauftragAuslesen, type InseratFund } from "./suchauftrag";

export interface ImapConfig { host: string; port: number; secure: boolean; user: string; pass: string; ordner: string; tageRueckwirkend: number }

export function imapConfig(env: NodeJS.ProcessEnv = process.env): ImapConfig | null {
  if (!env.IMAP_HOST || !env.IMAP_USER || !env.IMAP_PASS) return null;
  return {
    host: env.IMAP_HOST, port: Number(env.IMAP_PORT ?? 993), secure: (env.IMAP_SECURE ?? "true") !== "false",
    user: env.IMAP_USER, pass: env.IMAP_PASS, ordner: env.IMAP_ORDNER || "INBOX",
    tageRueckwirkend: Number(env.IMAP_TAGE_RUECKWIRKEND ?? 30),
  };
}

export const abrufIntervallMinuten = (env: NodeJS.ProcessEnv = process.env) => Math.max(5, Number(env.INSERATE_INTERVALL_MIN ?? 15));

/** Speichert gefundene Inserate; bekannte (gleicher Schlüssel) werden nicht doppelt angelegt. */
export async function inserateSpeichern(prisma: PrismaClient, funde: InseratFund[], mail: { betreff?: string; datum?: Date | null }): Promise<number> {
  let neu = 0;
  for (const f of funde) {
    const da = await prisma.inserat.findUnique({ where: { schluessel: f.schluessel } });
    if (da) {
      // Preisänderung: neue Mail mit anderem Preis → Preis aktualisieren und im Ausschnitt vermerken
      if (f.kaufpreis && da.kaufpreis && f.kaufpreis !== da.kaufpreis) {
        await prisma.inserat.update({ where: { id: da.id }, data: { kaufpreis: f.kaufpreis, ausschnitt: `Preis geändert (vorher ${da.kaufpreis} €). ${f.ausschnitt}`.slice(0, 600) } });
      }
      continue;
    }
    await prisma.inserat.create({ data: { ...f, mailBetreff: mail.betreff ?? "", mailDatum: mail.datum ?? null } });
    neu++;
  }
  return neu;
}

/** Eine Mail (Rohdaten .eml, HTML oder Text) auswerten und speichern. */
export async function mailVerarbeiten(prisma: PrismaClient, roh: string | Buffer): Promise<{ gefunden: number; neu: number }> {
  const s = typeof roh === "string" ? roh : roh.toString("utf8");
  const istEml = /^(?:[\w-]+:.*\r?\n)+/m.test(s.slice(0, 2000)) && /^(?:From|Subject|Content-Type|MIME-Version):/im.test(s.slice(0, 4000));
  let html: string | null = null, text: string | null = null, betreff = "", datum: Date | null = null;
  if (istEml || Buffer.isBuffer(roh)) {
    const m = await simpleParser(roh);
    html = typeof m.html === "string" ? m.html : null; text = m.text ?? null; betreff = m.subject ?? ""; datum = m.date ?? null;
  } else if (/<\/?(html|body|table|div|a|p|td)\b/i.test(s)) html = s;
  else text = s;
  const funde = suchauftragAuslesen({ html, text });
  const neu = await inserateSpeichern(prisma, funde, { betreff, datum });
  return { gefunden: funde.length, neu };
}

let laeuft = false;

/** Holt neue Mails aus dem Postfach. Merkt sich die letzte gelesene UID je Ordner. */
export async function postfachAbrufen(prisma: PrismaClient, cfg = imapConfig()): Promise<{ mails: number; gefunden: number; neu: number; fehler: string }> {
  const lauf = { mails: 0, gefunden: 0, neu: 0, fehler: "" };
  if (!cfg) { lauf.fehler = "Kein Postfach eingerichtet (IMAP_HOST, IMAP_USER, IMAP_PASS in .env)."; return lauf; }
  if (laeuft) { lauf.fehler = "Abruf läuft bereits."; return lauf; }
  laeuft = true;
  const { ImapFlow } = await import("imapflow");
  const client = new ImapFlow({ host: cfg.host, port: cfg.port, secure: cfg.secure, auth: { user: cfg.user, pass: cfg.pass }, logger: false });
  try {
    await client.connect();
    const lock = await client.getMailboxLock(cfg.ordner, { readOnly: true });
    try {
      const mb = client.mailbox;
      const uidValidity = mb && typeof mb === "object" ? String(mb.uidValidity) : "0";
      const standId = `${cfg.user}|${cfg.ordner}`;
      const stand = await prisma.abrufStand.findUnique({ where: { id: standId } });
      const ab = stand && stand.uidValidity === uidValidity ? stand.letzteUid + 1 : null;
      const suche = ab ? { uid: `${ab}:*` } : { since: new Date(Date.now() - cfg.tageRueckwirkend * 86400_000) };
      const uids = ((await client.search(suche, { uid: true })) || []).filter((u) => !ab || u >= ab);
      let max = stand?.letzteUid ?? 0;
      for (const uid of uids) {
        const msg = await client.fetchOne(String(uid), { source: true }, { uid: true });
        if (msg && msg.source) {
          lauf.mails++;
          try {
            const r = await mailVerarbeiten(prisma, msg.source);
            lauf.gefunden += r.gefunden; lauf.neu += r.neu;
          } catch (e) { lauf.fehler += `Mail ${uid}: ${(e as Error).message}. `; }
        }
        max = Math.max(max, uid);
      }
      await prisma.abrufStand.upsert({ where: { id: standId }, update: { uidValidity, letzteUid: max }, create: { id: standId, uidValidity, letzteUid: max } });
    } finally { lock.release(); }
    await client.logout();
  } catch (e) {
    lauf.fehler += (e as Error).message || String(e);
    try { client.close(); } catch { /* egal */ }
  } finally { laeuft = false; }
  await prisma.abrufLauf.create({ data: { quelle: "Postfach", ...lauf } });
  return lauf;
}
