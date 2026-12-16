"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { exposeAuslesen, type Fund } from "@/lib/import/expose";
import { FELD, FELDER, type FeldMap } from "@/lib/felder";
import { heuteIso } from "@/lib/mapping";
import { fmtEuro, fmtPct } from "@/lib/format";
import { objektAusImport } from "../actions";

async function pdfText(file: File): Promise<string> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
  const doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
  const seiten: string[] = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const c = await page.getTextContent();
    let zeile = "";
    const out: string[] = [];
    for (const it of c.items as { str: string; hasEOL?: boolean }[]) {
      zeile += it.str;
      if (it.hasEOL) { out.push(zeile); zeile = ""; } else zeile += " ";
    }
    if (zeile) out.push(zeile);
    seiten.push(out.join("\n"));
  }
  return seiten.join("\n\n");
}

const anzeige = (key: string, v: string) => {
  const t = FELD[key]?.typ;
  if (t === "geld") return fmtEuro(v);
  if (t === "prozent") return fmtPct(v);
  if (v === "true") return "ja";
  if (v === "false") return "nein";
  return v;
};

export function Import() {
  const router = useRouter();
  const [text, setText] = useState("");
  const [datei, setDatei] = useState("");
  const [funde, setFunde] = useState<(Fund & { an: boolean })[] | null>(null);
  const [name, setName] = useState("");
  const [laden, setLaden] = useState(false);
  const [fehler, setFehler] = useState("");

  const auslesen = (t: string) => {
    const f = exposeAuslesen(t).map((x) => ({ ...x, an: !x.key.startsWith("_") }));
    setFunde(f);
    const ort = f.find((x) => x.key === "ort")?.value;
    const zi = f.find((x) => x.key === "zimmer")?.value;
    if (!name) setName([ort, zi ? `${zi.replace(".", ",")}-Zi.-Wohnung` : "Wohnung"].filter(Boolean).join(", "));
  };

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="card space-y-2">
        <label className="block"><span className="lbl">Exposétext</span>
          <textarea className="inp min-h-72 font-mono text-xs" value={text} onChange={(e) => setText(e.target.value)} placeholder="Exposétext hier einfügen…" />
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <label className="btn cursor-pointer">PDF wählen
            <input type="file" accept="application/pdf" className="hidden" onChange={async (e) => {
              const file = e.target.files?.[0]; if (!file) return;
              setLaden(true); setFehler("");
              try {
                const t = await pdfText(file);
                if (t.replace(/\s/g, "").length < 50) setFehler("Kaum Text gefunden – vermutlich ein gescanntes PDF. Bitte Text abtippen oder kopieren.");
                setText(t); setDatei(file.name); auslesen(t);
              } catch (err) { setFehler(`PDF konnte nicht gelesen werden: ${(err as Error).message}`); }
              setLaden(false);
            }} />
          </label>
          <button className="btn-primary" disabled={!text.trim()} onClick={() => auslesen(text)}>Werte auslesen</button>
          {laden && <span className="text-sm text-muted">lese PDF…</span>}
          {datei && <span className="text-xs text-muted">{datei}</span>}
        </div>
        {fehler && <p className="text-sm text-bad">{fehler}</p>}
      </div>

      <div className="card space-y-2">
        <h2 className="h2">Gefundene Werte prüfen</h2>
        {!funde && <p className="text-sm text-muted">Noch nichts ausgelesen.</p>}
        {funde && !funde.length && <p className="text-sm text-warn">Keine Werte erkannt. Du kannst das Objekt trotzdem anlegen und alles manuell eintragen.</p>}
        {funde && funde.length > 0 && (
          <div className="space-y-1">
            {funde.map((x, i) => x.key.startsWith("_") ? (
              <div key={x.key} className="rounded border border-warn p-2 text-xs"><b>Hinweis:</b> {x.hinweis}: <b>{fmtEuro(x.value)}</b><div className="text-muted">„{x.fundstelle}“</div></div>
            ) : (
              <div key={x.key} className="grid grid-cols-[auto_1fr] gap-2 border-b border-line py-1 text-sm">
                <input type="checkbox" checked={x.an} aria-label={`${FELD[x.key]?.label} übernehmen`} onChange={(e) => setFunde(funde.map((y, j) => (j === i ? { ...y, an: e.target.checked } : y)))} />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{FELD[x.key]?.label ?? x.key}</span>
                    <input className="inp w-40 py-0.5" value={x.value} aria-label={`Wert ${FELD[x.key]?.label}`} onChange={(e) => setFunde(funde.map((y, j) => (j === i ? { ...y, value: e.target.value } : y)))} />
                    <span className="text-xs text-muted">= {anzeige(x.key, x.value)}</span>
                    {x.status === "geschätzt" && <span className="text-[10px] text-warn">≈ geschätzt</span>}
                  </div>
                  <div className="text-[11px] text-muted">„{x.fundstelle}“{x.hinweis ? ` – ${x.hinweis}` : ""}</div>
                </div>
              </div>
            ))}
            <p className="text-xs text-muted">Nicht gefunden: {FELDER.filter((f) => ["kaufpreis", "wohnflaeche", "kaltmieteIst", "hausgeldNichtUmlagefaehig", "baujahr", "energieKlasse", "bundesland"].includes(f.key) && !funde.some((x) => x.key === f.key)).map((f) => f.label).join(", ") || "–"}</p>
          </div>
        )}
        {funde && (
          <div className="space-y-2 border-t border-line pt-2">
            <input className="inp" value={name} onChange={(e) => setName(e.target.value)} placeholder="Objektname" />
            <button className="btn-primary w-full" onClick={async () => {
              const felder: FeldMap = {};
              for (const x of funde.filter((y) => y.an && !y.key.startsWith("_")))
                felder[x.key] = { value: x.value, status: x.status, quelle: `Exposé${datei ? ` (${datei})` : ""}: „${x.fundstelle.slice(0, 120)}“`, datum: heuteIso() };
              const r = await objektAusImport(name || "Importiertes Objekt", felder, text, datei, funde);
              if (r.ok) router.push(`/objekt/${r.id}`); else setFehler(r.fehler.join(" · "));
            }}>Bestätigen & Objekt anlegen</button>
            {fehler && <p className="text-sm text-bad">{fehler}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
