"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ObjektPlain } from "@/lib/repo";
import type { BewertungsConfig } from "@/lib/calc/bewertung";
import { KAUFSTATUS, type FeldMap } from "@/lib/felder";
import { analysiere } from "@/lib/analyse";
import { fmtEuro, fmtPct, fmtNum } from "@/lib/format";
import { AmpelBadge } from "@/components/ui";
import { statusSetzen, objektLoeschen, objektDuplizieren } from "./actions";

type Sort = "score" | "cashflow" | "rendite" | "preis" | "datum";

export function Dashboard({ objekte, profil, config }: { objekte: ObjektPlain[]; profil: FeldMap; config: BewertungsConfig }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("alle");
  const [ampel, setAmpel] = useState("alle");
  const [sort, setSort] = useState<Sort>("score");
  const [demo, setDemo] = useState(true);
  const [auswahl, setAuswahl] = useState<string[]>([]);

  const zeilen = useMemo(() => objekte.map((o) => {
    const a = analysiere(o.felder, o.darlehen, profil, config);
    return { o, a, ort: o.felder.ort?.value ?? "", preis: a.kz.basis.kaufpreis };
  }), [objekte, profil, config]);

  const gefiltert = zeilen
    .filter((z) => demo || !z.o.isDemo)
    .filter((z) => status === "alle" || z.o.status === status)
    .filter((z) => ampel === "alle" || z.a.bew.ampel === ampel)
    .filter((z) => !q || `${z.o.name} ${z.ort} ${z.o.felder.adresse?.value ?? ""}`.toLowerCase().includes(q.toLowerCase()))
    .sort((x, y) => {
      switch (sort) {
        case "score": return y.a.bew.score - x.a.bew.score;
        case "cashflow": return y.a.kz.basis.cashflowVorSteuern.cmp(x.a.kz.basis.cashflowVorSteuern);
        case "rendite": return (y.a.kz.k.nettomietrendite.wert?.toNumber() ?? -1) - (x.a.kz.k.nettomietrendite.wert?.toNumber() ?? -1);
        case "preis": return x.preis.cmp(y.preis);
        default: return y.o.updatedAt.localeCompare(x.o.updatedAt);
      }
    });

  if (!objekte.length) return (
    <div className="card text-sm">Noch keine Objekte. Starte mit dem <Link className="underline" href="/schnellcheck">Schnellcheck</Link>, einem <Link className="underline" href="/import">Exposé-Import</Link> oder lade unter <Link className="underline" href="/daten">Daten</Link> die Demo-Objekte.</div>
  );

  return (
    <div className="space-y-3">
      <div className="card flex flex-wrap items-end gap-2 p-3">
        <label className="min-w-40 flex-1"><span className="lbl">Suche</span><input className="inp" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name, Ort, Adresse" /></label>
        <label><span className="lbl">Kaufstatus</span><select className="inp" value={status} onChange={(e) => setStatus(e.target.value)}><option value="alle">alle</option>{KAUFSTATUS.map((s) => <option key={s}>{s}</option>)}</select></label>
        <label><span className="lbl">Ampel</span><select className="inp" value={ampel} onChange={(e) => setAmpel(e.target.value)}><option value="alle">alle</option><option value="gruen">Grün</option><option value="gelb">Gelb</option><option value="rot">Rot</option></select></label>
        <label><span className="lbl">Sortierung</span><select className="inp" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
          <option value="score">Score</option><option value="cashflow">Cashflow</option><option value="rendite">Nettomietrendite</option><option value="preis">Kaufpreis</option><option value="datum">zuletzt geändert</option>
        </select></label>
        <label className="flex items-center gap-1 pb-2 text-sm"><input type="checkbox" checked={demo} onChange={(e) => setDemo(e.target.checked)} /> Demo-Objekte</label>
        <button className="btn" disabled={auswahl.length < 2} onClick={() => router.push(`/vergleich?ids=${auswahl.join(",")}`)}>Vergleichen ({auswahl.length}/5)</button>
      </div>

      <div className="grid gap-2">
        {gefiltert.map(({ o, a, ort }) => {
          const cf = a.kz.basis.cashflowVorSteuern.div(12);
          return (
            <div key={o.id} className="card grid gap-2 p-3 sm:grid-cols-[auto_1fr_auto] sm:items-center">
              <input type="checkbox" aria-label={`${o.name} zum Vergleich`} className="hidden sm:block" checked={auswahl.includes(o.id)} disabled={!auswahl.includes(o.id) && auswahl.length >= 5}
                onChange={(e) => setAuswahl(e.target.checked ? [...auswahl, o.id] : auswahl.filter((x) => x !== o.id))} />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Link href={`/objekt/${o.id}`} className="truncate font-semibold hover:underline">{o.name}</Link>
                  {o.isDemo && <span className="rounded bg-warn px-1.5 text-[10px] font-bold text-white dark:text-black">DEMO</span>}
                  <AmpelBadge a={a.bew.ampel} klein />
                  <span className="text-xs text-muted">Score {a.bew.score}</span>
                </div>
                <div className="text-xs text-muted">{[ort, o.felder.wohnflaeche?.value ? `${fmtNum(o.felder.wohnflaeche.value, 0)} m²` : null].filter(Boolean).join(" · ")}</div>
                <div className="mt-1 grid grid-cols-2 gap-x-4 text-sm sm:grid-cols-4">
                  <span>Preis <b>{fmtEuro(a.kz.basis.kaufpreis, 0)}</b></span>
                  <span>CF/Monat <b className={cf.gte(0) ? "text-good" : "text-bad"}>{fmtEuro(cf)}</b></span>
                  <span>Netto <b>{fmtPct(a.kz.k.nettomietrendite.wert)}</b></span>
                  <span>Zielpreis <b>{a.bew.zielpreis ? fmtEuro(a.bew.zielpreis, 0) : "–"}</b></span>
                </div>
              </div>
              <div className="flex flex-wrap gap-1">
                <select aria-label="Kaufstatus" className="inp w-auto text-xs" value={o.status} onChange={async (e) => { await statusSetzen(o.id, e.target.value); router.refresh(); }}>
                  {KAUFSTATUS.map((s) => <option key={s}>{s}</option>)}
                </select>
                <button className="btn px-2 py-1 text-xs" onClick={async () => { const r = await objektDuplizieren(o.id); if (r.ok) router.refresh(); }}>Kopie</button>
                <button className="btn px-2 py-1 text-xs text-bad" onClick={async () => { if (confirm(`„${o.name}“ löschen?`)) { await objektLoeschen(o.id); router.refresh(); } }}>Löschen</button>
              </div>
            </div>
          );
        })}
        {!gefiltert.length && <div className="card text-sm text-muted">Keine Objekte für diesen Filter.</div>}
      </div>
    </div>
  );
}
