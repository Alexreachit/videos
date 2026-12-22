"use client";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { Vorbewertung } from "@/lib/inserate/vorbewertung";
import { fmtEuro, fmtPct, fmtNum, parseDe } from "@/lib/format";
import { AmpelBadge } from "@/components/ui";
import { inseratUebernehmen, inseratStatus, jetztAbrufen, mailEinfuegen, schaetzwerteSpeichern, verworfeneLoeschen } from "./actions";

export interface InseratZeile {
  id: string; titel: string; portal: string; url: string; kaufpreis: string | null; wohnflaeche: string | null; zimmer: string | null;
  kaltmiete: string | null; plz: string | null; ort: string | null; ausschnitt: string; status: string; propertyId: string | null;
  eingang: string; vb: Vorbewertung;
}
interface Lauf { start: string; quelle: string; mails: number; gefunden: number; neu: number; fehler: string }
interface Schaetz { hausgeldQm: string; quelle: string; ortsmieten: { ort: string; wert: string }[] }

type Sort = "rendite" | "cashflow" | "qm" | "preis" | "neu";
const dz = (s: string | null) => (s ? s.replace(".", ",") : "");
const datum = (iso: string) => new Date(iso).toLocaleString("de-DE", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

export function Inserate({ zeilen, postfach, laeufe, schaetz }: { zeilen: InseratZeile[]; postfach: { user: string; host: string; ordner: string; intervall: number } | null; laeufe: Lauf[]; schaetz: Schaetz }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [meldung, setMeldung] = useState<{ ok: boolean; text: string } | null>(null);
  const [status, setStatus] = useState("offen");
  const [sort, setSort] = useState<Sort>("cashflow");
  const [maxPreis, setMaxPreis] = useState("");
  const [nurGut, setNurGut] = useState(false);
  const [q, setQ] = useState("");

  const ohneSchaetzung = !schaetz.hausgeldQm || schaetz.ortsmieten.every((m) => !m.wert);
  const liste = useMemo(() => {
    const mp = parseDe(maxPreis);
    const s = (z: InseratZeile, k: Sort): number => {
      switch (k) {
        case "rendite": return z.vb.bruttorendite ?? -1;
        case "cashflow": return z.vb.cfMonatZiel ?? -1e9;
        case "qm": return -(z.vb.preisProQm ?? 1e9);
        case "preis": return -(Number(z.kaufpreis) || 1e12);
        default: return new Date(z.eingang).getTime();
      }
    };
    return zeilen
      .filter((z) => status === "alle" || (status === "offen" ? z.status === "neu" || z.status === "gemerkt" : z.status === status))
      .filter((z) => !mp || !z.kaufpreis || Number(z.kaufpreis) <= Number(mp))
      .filter((z) => !nurGut || z.vb.ampel === "gruen" || z.vb.ampel === "gelb")
      .filter((z) => !q || `${z.titel} ${z.ort} ${z.plz} ${z.portal}`.toLowerCase().includes(q.toLowerCase()))
      .sort((a, b) => s(b, sort) - s(a, sort));
  }, [zeilen, status, sort, maxPreis, nurGut, q]);

  const aktion = (f: () => Promise<{ ok: boolean; info?: string; fehler?: string[]; id?: string } | void>, weiter?: (id: string) => void) =>
    start(async () => {
      const r = await f();
      if (r && "ok" in r) {
        setMeldung(r.ok ? (r.info ? { ok: true, text: r.info } : null) : { ok: false, text: (r.fehler ?? []).join(" ") });
        if (r.ok && r.id && weiter) weiter(r.id);
      }
      router.refresh();
    });

  const anzahlNeu = zeilen.filter((z) => z.status === "neu").length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="h1">Inserate aus Suchaufträgen</h1>
          <p className="text-sm text-muted">Neue Inserate kommen automatisch aus den Benachrichtigungs-Mails deiner Portal-Suchaufträge. Es werden keine Portalseiten ausgelesen – nur die Mails, die du ohnehin bekommst.</p>
        </div>
        {postfach && <button className="btn-primary" disabled={pending} onClick={() => aktion(jetztAbrufen)}>{pending ? "Rufe ab …" : "Jetzt abrufen"}</button>}
      </div>

      {meldung && <div className={`card text-sm ${meldung.ok ? "border-good" : "border-bad text-bad"}`} role="status">{meldung.text}</div>}

      {postfach ? (
        <div className="card text-sm">
          <b className="text-good">● Automatischer Abruf aktiv</b> – Postfach {postfach.user} ({postfach.host}, Ordner {postfach.ordner}), alle {postfach.intervall} Minuten, solange die App läuft.
          {laeufe[0] && <> Letzter Abruf: {datum(laeufe[0].start)} – {laeufe[0].mails} Mails, {laeufe[0].neu} neue Inserate{laeufe[0].fehler && <span className="text-bad"> – {laeufe[0].fehler}</span>}.</>}
        </div>
      ) : <Einrichtung />}

      <Schaetzwerte s={schaetz} warnung={ohneSchaetzung} onSave={(e) => aktion(() => schaetzwerteSpeichern(e))} pending={pending} />

      <div className="card flex flex-wrap items-end gap-3">
        <label className="min-w-40 flex-1"><span className="lbl">Suche</span><input className="inp" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ort, PLZ, Titel" /></label>
        <label><span className="lbl">Status</span>
          <select className="inp" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="offen">neu + gemerkt ({zeilen.filter((z) => z.status === "neu" || z.status === "gemerkt").length})</option>
            <option value="neu">nur neu ({anzahlNeu})</option><option value="gemerkt">gemerkt</option>
            <option value="übernommen">übernommen</option><option value="verworfen">verworfen</option><option value="alle">alle ({zeilen.length})</option>
          </select></label>
        <label className="w-36"><span className="lbl">Kaufpreis bis (€)</span><input className="inp text-right" inputMode="decimal" value={maxPreis} onChange={(e) => setMaxPreis(e.target.value)} placeholder="z. B. 120.000" /></label>
        <label><span className="lbl">Sortierung</span>
          <select className="inp" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
            <option value="cashflow">bester Cashflow (vorab)</option><option value="rendite">höchste Bruttorendite</option>
            <option value="qm">günstigster €/m²</option><option value="preis">günstigster Preis</option><option value="neu">neueste zuerst</option>
          </select></label>
        <label className="flex items-center gap-2 pb-2 text-sm"><input type="checkbox" checked={nurGut} onChange={(e) => setNurGut(e.target.checked)} /> nur vorab gelb/grün</label>
        {status === "verworfen" && liste.length > 0 && <button className="btn" onClick={() => confirm("Alle verworfenen Inserate endgültig löschen?") && aktion(verworfeneLoeschen)}>Verworfene löschen</button>}
      </div>

      <p className="text-xs text-muted">
        <b>Vorab-Bewertung:</b> Kaufpreis und Fläche stammen aus der Mail. Miete und Hausgeld sind – sofern nicht in der Mail – <b>deine eigenen Schätzwerte</b> (oben) und als „geschätzt“ markiert.
        Cashflow = vor Steuern pro Monat bei deinem Ziel-Leerstand, Vollfinanzierung zum Profil-Zins. Die Ampel ist nur eine Vorauswahl; erst mit Exposé (Import) wird es eine echte Prüfung.
      </p>

      {liste.length === 0 ? (
        <div className="card text-sm text-muted">{zeilen.length ? "Keine Inserate für diesen Filter." : "Noch keine Inserate. Sobald dein Postfach eingerichtet ist und Suchauftrags-Mails eintreffen, erscheinen sie hier automatisch."}</div>
      ) : (
        <>
        <div className="space-y-2 md:hidden">
          {liste.map((z) => (
            <div key={z.id} className={`card space-y-1 p-3 ${z.status === "verworfen" ? "opacity-50" : ""}`}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="truncate font-medium">{z.status === "neu" && <span className="mr-1 rounded bg-accent px-1 text-[10px] font-bold text-white dark:text-black">NEU</span>}{z.titel || "(ohne Titel)"}</div>
                  <div className="text-xs text-muted">{[z.plz, z.ort].filter(Boolean).join(" ") || "Ort unbekannt"} · {datum(z.eingang)} · {z.url ? <a className="underline" href={z.url} target="_blank" rel="noreferrer noopener">{z.portal} ↗</a> : z.portal}</div>
                </div>
                {z.vb.ampel ? <AmpelBadge a={z.vb.ampel} klein /> : <span className="shrink-0 text-xs text-muted">Daten fehlen</span>}
              </div>
              <div className="grid grid-cols-3 gap-1 text-sm">
                <div><span className="lbl block">Preis</span>{z.kaufpreis ? fmtEuro(z.kaufpreis, 0) : "fehlt"}</div>
                <div><span className="lbl block">Fläche</span>{z.wohnflaeche ? `${fmtNum(z.wohnflaeche, Number.isInteger(Number(z.wohnflaeche)) ? 0 : 1)} m²` : "fehlt"}</div>
                <div><span className="lbl block">€/m²</span>{z.vb.preisProQm !== null ? fmtEuro(z.vb.preisProQm, 0) : "–"}</div>
                <div><span className="lbl block">Miete{z.vb.mieteQuelle && z.vb.mieteQuelle !== "Mail" ? " (gesch.)" : ""}</span>{z.vb.mieteMonat !== null ? fmtEuro(z.vb.mieteMonat, 0) : "fehlt"}</div>
                <div><span className="lbl block">Cashflow</span><b className={z.vb.cfMonatZiel === null ? "" : z.vb.cfMonatZiel >= 0 ? "text-good" : "text-bad"}>{z.vb.cfMonatZiel !== null ? fmtEuro(z.vb.cfMonatZiel, 0) : "–"}</b></div>
                <div><span className="lbl block">Zielpreis</span>{z.vb.zielpreis !== null ? fmtEuro(z.vb.zielpreis, 0) : "–"}</div>
              </div>
              <div className="flex justify-end gap-1 pt-1">
                {z.propertyId ? <Link className="btn" href={`/objekt/${z.propertyId}`}>Öffnen</Link> :
                  <button className="btn" disabled={pending} onClick={() => aktion(() => inseratUebernehmen(z.id), (id) => router.push(`/objekt/${id}`))}>Prüfen</button>}
                {z.status !== "übernommen" && <>
                  <button className="btn px-3" disabled={pending} aria-label="Merken" onClick={() => aktion(() => inseratStatus(z.id, z.status === "gemerkt" ? "neu" : "gemerkt"))}>{z.status === "gemerkt" ? "★" : "☆"}</button>
                  <button className="btn px-3" disabled={pending} aria-label="Verwerfen" onClick={() => aktion(() => inseratStatus(z.id, z.status === "verworfen" ? "neu" : "verworfen"))}>{z.status === "verworfen" ? "↺" : "✕"}</button>
                </>}
              </div>
            </div>
          ))}
        </div>
        <div className="card hidden overflow-x-auto p-0 md:block">
          <table className="tbl min-w-[1040px] [&_td.text-right]:whitespace-nowrap">
            <thead><tr>
              <th>Eingang</th><th>Objekt</th><th className="text-right">Kaufpreis</th><th className="text-right">Fläche</th><th className="text-right">€/m²</th>
              <th className="text-right">Kaltmiete</th><th className="text-right">Brutto&shy;rendite</th><th className="text-right">Cashflow/Monat</th><th className="text-right">Zielpreis</th><th>Vorab</th><th></th>
            </tr></thead>
            <tbody>
              {liste.map((z) => (
                <tr key={z.id} className={z.status === "verworfen" ? "opacity-50" : ""}>
                  <td className="whitespace-nowrap text-xs text-muted">{datum(z.eingang)}{z.status === "neu" && <span className="mt-0.5 block w-fit rounded bg-accent px-1 text-[10px] font-bold text-white dark:text-black">NEU</span>}{z.status === "gemerkt" && <span className="ml-1">★</span>}</td>
                  <td className="max-w-64">
                    <div className="truncate font-medium" title={z.titel}>{z.titel || "(ohne Titel)"}</div>
                    <div className="text-xs text-muted">{[z.plz, z.ort].filter(Boolean).join(" ") || "Ort unbekannt"}{z.zimmer && ` · ${dz(z.zimmer)} Zi.`} · {z.url ? <a className="underline" href={z.url} target="_blank" rel="noreferrer noopener">{z.portal} ↗</a> : z.portal}</div>
                  </td>
                  <td className="text-right">{z.kaufpreis ? fmtEuro(z.kaufpreis, 0) : <span className="text-bad">fehlt</span>}</td>
                  <td className="text-right">{z.wohnflaeche ? `${fmtNum(z.wohnflaeche, Number.isInteger(Number(z.wohnflaeche)) ? 0 : 1)} m²` : <span className="text-bad">fehlt</span>}</td>
                  <td className="text-right">{z.vb.preisProQm !== null ? fmtEuro(z.vb.preisProQm, 0) : "–"}</td>
                  <td className="text-right">{z.vb.mieteMonat !== null ? <>{fmtEuro(z.vb.mieteMonat, 0)}{z.vb.mieteQuelle !== "Mail" && <span className="block text-[10px] text-warn">geschätzt</span>}</> : <span className="text-xs text-muted">fehlt</span>}</td>
                  <td className="text-right">{z.vb.bruttorendite !== null ? fmtPct(z.vb.bruttorendite, 1) : "–"}</td>
                  <td className={`text-right font-medium ${z.vb.cfMonatZiel === null ? "" : z.vb.cfMonatZiel >= 0 ? "text-good" : "text-bad"}`}>{z.vb.cfMonatZiel !== null ? fmtEuro(z.vb.cfMonatZiel, 0) : "–"}</td>
                  <td className="text-right">{z.vb.zielpreis !== null ? fmtEuro(z.vb.zielpreis, 0) : "–"}</td>
                  <td>{z.vb.ampel ? <AmpelBadge a={z.vb.ampel} klein /> : <span className="text-xs text-muted" title={z.vb.fehlt.join("; ")}>Daten fehlen</span>}</td>
                  <td className="whitespace-nowrap text-right">
                    {z.propertyId ? <Link className="btn" href={`/objekt/${z.propertyId}`}>Öffnen</Link> :
                      <button className="btn" disabled={pending} onClick={() => aktion(() => inseratUebernehmen(z.id), (id) => router.push(`/objekt/${id}`))} title="Als Objekt anlegen und vollständig prüfen">Prüfen</button>}
                    {z.status !== "übernommen" && <>
                      <button className="btn ml-1 px-2" disabled={pending} title={z.status === "gemerkt" ? "Merken aufheben" : "Merken"} onClick={() => aktion(() => inseratStatus(z.id, z.status === "gemerkt" ? "neu" : "gemerkt"))}>{z.status === "gemerkt" ? "★" : "☆"}</button>
                      <button className="btn ml-1 px-2" disabled={pending} title={z.status === "verworfen" ? "Wiederherstellen" : "Verwerfen"} onClick={() => aktion(() => inseratStatus(z.id, z.status === "verworfen" ? "neu" : "verworfen"))}>{z.status === "verworfen" ? "↺" : "✕"}</button>
                    </>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      )}

      <MailManuell pending={pending} onSend={(roh) => aktion(() => mailEinfuegen(roh))} laeufe={laeufe} />
    </div>
  );
}

function Einrichtung() {
  return (
    <div className="card space-y-2 border-warn text-sm">
      <h2 className="h2">Einmalig einrichten (ca. 10 Minuten) – danach läuft alles automatisch</h2>
      <ol className="list-decimal space-y-1 pl-5">
        <li><b>Postfach:</b> Am besten eine eigene, kostenlose Adresse nur für Suchaufträge anlegen (z. B. Gmail). Bei Gmail: Zwei-Faktor-Anmeldung aktivieren und unter „App-Passwörter“ ein Passwort für „Immo-Check“ erstellen.</li>
        <li><b>Suchaufträge</b> bei ImmoScout24, Immowelt und Kleinanzeigen mit dieser Adresse anlegen: Eigentumswohnung kaufen, deine Orte (Leipzig, Halle, Jena, Erfurt, Gera, Naumburg, Zeitz, Weißenfels + Umkreis), Preisgrenze. Benachrichtigung „sofort“ bzw. „täglich“ per E-Mail.</li>
        <li><b>Zugang eintragen:</b> In der Datei <code>immo-check/.env</code> die Zeilen <code>IMAP_HOST</code>, <code>IMAP_USER</code>, <code>IMAP_PASS</code> ausfüllen (Vorlage in <code>.env.example</code>) und die App neu starten (<code>npm run dev</code>).</li>
        <li><b>Schätzwerte</b> unten eintragen (Miete €/m² je Ort, Hausgeld €/m²), damit die Vorab-Ampel rechnen kann.</li>
      </ol>
      <p className="text-xs text-muted">Die Zugangsdaten bleiben auf deinem Rechner. Die App liest die Mails nur – sie löscht, verschiebt oder markiert nichts. Abruf alle 15 Minuten, solange die App läuft; ohne laufende App: <code>npm run inserate</code> per Aufgabenplanung.</p>
    </div>
  );
}

function Schaetzwerte({ s, warnung, onSave, pending }: { s: Schaetz; warnung: boolean; onSave: (e: { hausgeldQm: string; ortsmieten: { ort: string; wert: string }[]; quelle: string }) => void; pending: boolean }) {
  const [hg, setHg] = useState(dz(s.hausgeldQm));
  const [quelle, setQuelle] = useState(s.quelle);
  const [orte, setOrte] = useState(s.ortsmieten.map((m) => ({ ...m, wert: dz(m.wert) })));
  const [neuOrt, setNeuOrt] = useState("");
  return (
    <details className="card" open={warnung}>
      <summary className="cursor-pointer font-semibold">Eigene Schätzwerte für die Vorab-Bewertung {warnung ? <span className="text-sm font-normal text-warn">– noch nicht ausgefüllt: ohne sie keine Rendite/Ampel</span> : <span className="text-sm font-normal text-muted">(Status: geschätzt)</span>}</summary>
      <p className="mt-2 text-xs text-muted">Die App erfindet keine Mieten. Trage typische Kaltmieten (€/m²) für deine Orte ein – z. B. aus dem Mietspiegel der Stadt oder vergleichbaren Mietinseraten – und ein typisches nicht umlagefähiges Hausgeld (inkl. Verwaltung und Rücklage, oft ca. 1,5–3 €/m²; bitte selbst prüfen). Leere Felder = keine Schätzung.</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_2fr]">
        <div className="space-y-2">
          <label className="block"><span className="lbl">Hausgeld nicht umlagefähig (€/m² und Monat)</span><input className="inp text-right" inputMode="decimal" value={hg} onChange={(e) => setHg(e.target.value)} placeholder="z. B. 2,20" /></label>
          <label className="block"><span className="lbl">Quelle der Schätzwerte</span><input className="inp" value={quelle} onChange={(e) => setQuelle(e.target.value)} placeholder="z. B. Mietspiegel Leipzig 2026" /></label>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {orte.map((o, i) => (
            <label key={o.ort} className="block"><span className="lbl">{o.ort} (€/m²)</span>
              <input className="inp text-right" inputMode="decimal" value={o.wert} onChange={(e) => setOrte(orte.map((x, j) => (j === i ? { ...x, wert: e.target.value } : x)))} placeholder="–" /></label>
          ))}
          <div className="flex items-end gap-1">
            <input className="inp" value={neuOrt} onChange={(e) => setNeuOrt(e.target.value)} placeholder="weiterer Ort" aria-label="weiterer Ort" />
            <button type="button" className="btn" onClick={() => { if (neuOrt.trim() && !orte.some((o) => o.ort === neuOrt.trim())) setOrte([...orte, { ort: neuOrt.trim(), wert: "" }]); setNeuOrt(""); }}>+</button>
          </div>
        </div>
      </div>
      <button className="btn-primary mt-3" disabled={pending} onClick={() => onSave({ hausgeldQm: hg, ortsmieten: orte.filter((o) => o.wert.trim()), quelle })}>Schätzwerte speichern</button>
    </details>
  );
}

function MailManuell({ pending, onSend, laeufe }: { pending: boolean; onSend: (roh: string) => void; laeufe: Lauf[] }) {
  const [roh, setRoh] = useState("");
  return (
    <details className="card">
      <summary className="cursor-pointer font-semibold">Suchauftrags-Mail von Hand einlesen (Test / ohne Postfach)</summary>
      <p className="mt-2 text-xs text-muted">Mail als <b>.eml</b> speichern (Gmail: ⋮ → „Original herunterladen“; Outlook/Thunderbird: „Speichern unter“) und hier hochladen – oder den Mailtext einfügen. Mit .eml werden die Inserats-Links sicher erkannt.</p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <input type="file" accept=".eml,.html,.htm,.txt,message/rfc822" onChange={async (e) => { const f = e.target.files?.[0]; if (f) onSend(await f.text()); e.target.value = ""; }} />
      </div>
      <textarea className="inp mt-2 h-32 font-mono text-xs" value={roh} onChange={(e) => setRoh(e.target.value)} placeholder="… oder Mailtext hier einfügen" />
      <button className="btn mt-2" disabled={pending || !roh.trim()} onClick={() => { onSend(roh); setRoh(""); }}>Einlesen</button>
      {laeufe.length > 0 && (
        <table className="tbl mt-3 text-xs">
          <thead><tr><th>Zeit</th><th>Quelle</th><th className="text-right">Mails</th><th className="text-right">Inserate</th><th className="text-right">neu</th><th>Fehler</th></tr></thead>
          <tbody>{laeufe.map((l) => <tr key={l.start + l.quelle}><td>{datum(l.start)}</td><td>{l.quelle}</td><td className="text-right">{l.mails}</td><td className="text-right">{l.gefunden}</td><td className="text-right">{l.neu}</td><td className="text-bad">{l.fehler}</td></tr>)}</tbody>
        </table>
      )}
    </details>
  );
}
