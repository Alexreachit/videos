/**
 * Liest Inserate aus Suchauftrags-Mails der Portale (ImmoScout24, Immowelt, Kleinanzeigen, …).
 * Es wird NUR der Mailinhalt ausgewertet, den der Nutzer selbst erhalten hat – kein Abruf der Portalseiten.
 * Die Mails enthalten meist nur Preis, Fläche, Zimmer und Ort; alles Weitere bleibt "fehlt".
 */
import { createHash } from "node:crypto";
import { parseDe } from "../format";

export interface InseratFund {
  schluessel: string;
  portal: string;
  url: string;
  titel: string;
  kaufpreis: string | null;
  wohnflaeche: string | null;
  zimmer: string | null;
  kaltmiete: string | null;
  plz: string | null;
  ort: string | null;
  ausschnitt: string;
}

interface Muster { portal: string; re: RegExp; url: (id: string) => string }
const MUSTER: Muster[] = [
  { portal: "ImmoScout24", re: /immobilienscout24\.de\/expose\/(\d{5,})/i, url: (id) => `https://www.immobilienscout24.de/expose/${id}` },
  { portal: "Immowelt", re: /immowelt\.de\/(?:expose|projekte\/expose)\/([\w-]{5,})/i, url: (id) => `https://www.immowelt.de/expose/${id}` },
  { portal: "Kleinanzeigen", re: /kleinanzeigen\.de\/s-anzeige\/[^\s"'<>?#]*?\/(\d{6,}-\d+-\d+)/i, url: (id) => `https://www.kleinanzeigen.de/s-anzeige/${id}` },
  { portal: "Immonet", re: /immonet\.de\/(?:angebot|expose)\/(\d{5,})/i, url: (id) => `https://www.immonet.de/angebot/${id}` },
  { portal: "Ohne-Makler", re: /ohne-makler\.net\/immobilie\/(\d{4,})/i, url: (id) => `https://www.ohne-makler.net/immobilie/${id}/` },
];

/** Erkennt einen Inserats-Link, auch wenn er in einem Weiterleitungs-Link (Tracking) steckt. */
export function inseratAusUrl(roh: string): { portal: string; id: string; url: string } | null {
  const kandidaten = [roh];
  try {
    let u = roh;
    for (let i = 0; i < 3; i++) { const dec = decodeURIComponent(u); if (dec === u) break; u = dec; kandidaten.push(u); }
  } catch { /* ungültige Kodierung – Original reicht */ }
  for (const k of kandidaten) for (const m of MUSTER) {
    const t = m.re.exec(k);
    if (t) return { portal: m.portal, id: t[1], url: m.url(t[1]) };
  }
  return null;
}

const ENT: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", euro: "€", sup2: "²", auml: "ä", ouml: "ö", uuml: "ü", Auml: "Ä", Ouml: "Ö", Uuml: "Ü", szlig: "ß", ndash: "–", mdash: "—", middot: "·", bull: "•" };
const entities = (s: string) => s
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&([a-z0-9]+);/gi, (m, n) => ENT[n] ?? m);

/** HTML → Text, Links bleiben als ⟦URL⟧ an ihrer Position erhalten. */
export function htmlZuText(html: string): string {
  return entities(
    html
      .replace(/<(script|style|head)[\s\S]*?<\/\1>/gi, " ")
      .replace(/<a\b[^>]*?href\s*=\s*["']([^"']+)["'][^>]*>/gi, (_, h) => ` ⟦${h}⟧ `)
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/(p|div|tr|td|th|li|h[1-6]|table|section)>/gi, "\n")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/[ \t\u00a0]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{2,}/g, "\n")
    .trim();
}

const ZAHL = String.raw`(\d{1,3}(?:[.\s]\d{3})+(?:,\d{1,2})?|\d+(?:,\d{1,2})?)`;
const EURO = String.raw`\s*(?:€|EUR|Euro)`;
const geld = (s: string) => parseDe(s.replace(/\s/g, ""));

function zahlen(text: string, re: RegExp): { wert: number; roh: string; index: number }[] {
  const out: { wert: number; roh: string; index: number }[] = [];
  for (const m of text.matchAll(re)) {
    const v = geld(m[1]);
    if (v !== null) out.push({ wert: Number(v), roh: v, index: m.index ?? 0 });
  }
  return out;
}

/** Wertet den Textabschnitt eines einzelnen Inserats aus. */
export function abschnittAuslesen(text: string): Omit<InseratFund, "schluessel" | "portal" | "url" | "ausschnitt"> {
  const t = text.replace(/⟦[^⟧]*⟧/g, " ").replace(/ /g, " ");
  // Kaufpreis: zuerst mit Bezeichnung, sonst größter €-Betrag ≥ 5.000 (Hausgeld/Miete sind kleiner)
  let kaufpreis: string | null = null;
  const mitLabel = new RegExp(String.raw`Kaufpreis[^\d\n]{0,20}` + ZAHL + EURO, "i").exec(t);
  if (mitLabel) kaufpreis = geld(mitLabel[1]);
  if (!kaufpreis) {
    const alle = zahlen(t, new RegExp(ZAHL + EURO, "gi")).filter((z) => z.wert >= 5000 && z.wert <= 5_000_000);
    if (alle.length) kaufpreis = alle.reduce((a, b) => (b.wert > a.wert ? b : a)).roh;
  }
  const fl = new RegExp(String.raw`Wohnfläche[^\d\n]{0,15}` + ZAHL + String.raw`\s*(?:m²|m2|qm)`, "i").exec(t)
    ?? new RegExp(ZAHL + String.raw`\s*(?:m²|m2|qm)(?!\s*Grund)`, "i").exec(t);
  const wohnflaeche = fl ? geld(fl[1]) : null;
  const zi = /(\d{1,2}(?:[,.]5)?)\s*(?:Zi\b\.?|Zimmer|-Zi)/i.exec(t) ?? /Zimmer[:\s]+(\d{1,2}(?:[,.]5)?)/i.exec(t);
  const zimmer = zi ? parseDe(zi[1].replace(".", ",")) : null;
  const mi = new RegExp(String.raw`(?:Kaltmiete|Mieteinnahmen?|Ist-?Miete|Nettokaltmiete)[^\d\n]{0,25}` + ZAHL + EURO, "i").exec(t);
  const kaltmiete = mi ? geld(mi[1]) : null;
  const ortM = /\b(0[1-9]\d{3}|[1-9]\d{4})\s+([A-ZÄÖÜ][\p{L}\-. ]{1,40}?)(?=\s*(?:[,(\n|•·–-]|$))/mu.exec(t);
  const plz = ortM ? ortM[1] : null;
  const ort = ortM ? ortM[2].trim() : null;
  const titel = t.split("\n").map((z) => z.trim())
    .find((z) => z.length >= 12 && z.length <= 140 && /[a-zäöü]{3}/i.test(z) && !/^\d/.test(z) && !/(€|m²|qm|http)/i.test(z) && !/Suchauftrag|neue (Anzeigen|Angebote|Treffer|Immobilien|Wohnungen)|ansehen|abmelden/i.test(z)) ?? "";
  return { titel, kaufpreis, wohnflaeche, zimmer: zimmer ? zimmer.replace(",", ".") : null, kaltmiete, plz, ort };
}

/** Findet alle Inserate in einer Mail (HTML bevorzugt, sonst Text). */
export function suchauftragAuslesen(mail: { html?: string | null; text?: string | null }): InseratFund[] {
  const text = mail.html ? htmlZuText(mail.html) : (mail.text ?? "").replace(/(https?:\/\/[^\s<>"')]+)/g, " ⟦$1⟧ ");
  const vorkommen: { key: string; portal: string; url: string; index: number }[] = [];
  for (const m of text.matchAll(/⟦([^⟧]+)⟧/g)) {
    const i = inseratAusUrl(m[1]);
    if (i) vorkommen.push({ key: `${i.portal}:${i.id}`, portal: i.portal, url: i.url, index: m.index ?? 0 });
  }
  // Je Inserat: erstes und letztes Vorkommen seines Links
  const gruppen: { key: string; portal: string; url: string; erst: number; letzt: number }[] = [];
  for (const v of vorkommen) {
    const g = gruppen.find((x) => x.key === v.key);
    const ende = text.indexOf("⟧", v.index) + 1;
    if (g) g.letzt = ende; else gruppen.push({ key: v.key, portal: v.portal, url: v.url, erst: v.index, letzt: ende });
  }
  // Zwei mögliche Layouts: Daten NACH dem Link (typisch HTML-Karten) oder VOR dem Link (typisch Text-Mails).
  // Je Mail wird das Layout gewählt, bei dem mehr Inserate Preis UND Fläche ergeben.
  const nach = gruppen.map((g, k) => text.slice(g.erst, k + 1 < gruppen.length ? gruppen[k + 1].erst : Math.min(text.length, g.letzt + 600)));
  const vor = gruppen.map((g, k) => text.slice(k > 0 ? gruppen[k - 1].letzt : Math.max(0, g.erst - 800), g.letzt));
  const auswerten = (abschnitte: string[]) => abschnitte.map((a) => ({ a, w: abschnittAuslesen(a) }));
  const wn = auswerten(nach), wv = auswerten(vor);
  const treffer = (l: typeof wn) => l.filter((x) => x.w.kaufpreis && x.w.wohnflaeche).length;
  const gewaehlt = treffer(wv) > treffer(wn) ? wv : wn;
  const funde: InseratFund[] = [];
  gruppen.forEach((g, k) => {
    const { a, w } = gewaehlt[k];
    if (!w.kaufpreis && !w.wohnflaeche) return; // nur Logo/Fußzeilen-Link
    funde.push({ schluessel: g.key, portal: g.portal, url: g.url, ...w, ausschnitt: a.replace(/⟦[^⟧]*⟧/g, " ").replace(/\s+/g, " ").trim().slice(0, 500) });
  });
  // Mails ohne erkennbare Inserats-Links (z. B. reiner Text ohne URL): als ein Inserat werten, falls Preis+Fläche da sind
  if (!funde.length && !vorkommen.length) {
    const w = abschnittAuslesen(text);
    if (w.kaufpreis && w.wohnflaeche) {
      const h = createHash("sha1").update(`${w.titel}|${w.kaufpreis}|${w.wohnflaeche}|${w.plz}`).digest("hex").slice(0, 16);
      funde.push({ schluessel: `mail:${h}`, portal: "unbekannt", url: "", ...w, ausschnitt: text.replace(/⟦[^⟧]*⟧/g, " ").replace(/\s+/g, " ").trim().slice(0, 500) });
    }
  }
  return funde;
}
