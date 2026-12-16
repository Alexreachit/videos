"use client";
import type { DarlehenPlain } from "@/lib/mapping";
import type { AufgeloestesDarlehen } from "@/lib/calc/darlehen";
import { monatsrate } from "@/lib/calc/darlehen";
import { fmtEuro } from "@/lib/format";
import { ZahlInput, StatusBadge } from "../ui";

export function DarlehenEditor({ darlehen, onChange, aufgeloest, luecke }: { darlehen: DarlehenPlain[]; onChange: (d: DarlehenPlain[]) => void; aufgeloest: AufgeloestesDarlehen[]; luecke: string }) {
  const set = (i: number, p: Partial<DarlehenPlain>) => onChange(darlehen.map((d, j) => (j === i ? { ...d, ...p } : d)));
  return (
    <div className="space-y-3">
      {darlehen.map((d, i) => (
        <div key={i} className="rounded-lg border border-line p-3">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <input className="inp w-48 font-semibold" value={d.name} aria-label="Name Darlehen" onChange={(e) => set(i, { name: e.target.value })} />
            <select className="inp w-auto" value={d.typ} onChange={(e) => set(i, { typ: e.target.value as DarlehenPlain["typ"] })}><option value="bank">Bank</option><option value="kfw">KfW/Förder</option><option value="sonstig">sonstig</option></select>
            <StatusBadge s={d.status} />
            <select className="inp w-auto text-xs" value={d.status} aria-label="Status Darlehen" onChange={(e) => set(i, { status: e.target.value as DarlehenPlain["status"] })}><option value="belegt">belegt (Angebot)</option><option value="geschätzt">geschätzt</option><option value="fehlt">fehlt</option></select>
            <button className="btn ml-auto px-2 py-1 text-xs text-bad" onClick={() => onChange(darlehen.filter((_, j) => j !== i))}>Entfernen</button>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <label className="col-span-2 flex items-center gap-2 text-sm sm:col-span-4"><input type="checkbox" checked={d.rest} onChange={(e) => onChange(darlehen.map((x, j) => ({ ...x, rest: j === i ? e.target.checked : e.target.checked ? false : x.rest })))} /> Restfinanzierung (Betrag = Gesamtkosten − Eigenkapital − andere Darlehen)</label>
            <label><span className="lbl">Betrag (€)</span>{d.rest ? <div className="inp text-right text-muted">{fmtEuro(aufgeloest[i]?.betrag, 0)}</div> : <ZahlInput value={d.betrag} onChange={(v) => set(i, { betrag: v })} ariaLabel="Betrag" />}</label>
            <label><span className="lbl">Sollzins</span><ZahlInput prozent value={d.sollzins} onChange={(v) => set(i, { sollzins: v ?? "0" })} ariaLabel="Sollzins" /></label>
            <label><span className="lbl">Anf. Tilgung</span><ZahlInput prozent value={d.tilgung} onChange={(v) => set(i, { tilgung: v ?? "0" })} ariaLabel="Tilgung" /></label>
            <label><span className="lbl">Zinsbindung (Jahre)</span><ZahlInput value={String(d.zinsbindungJahre)} onChange={(v) => set(i, { zinsbindungJahre: Math.round(Number(v ?? 0)) })} ariaLabel="Zinsbindung" /></label>
            <label><span className="lbl">Anschlusszins (leer = Sollzins)</span><ZahlInput prozent value={d.anschlusszins} onChange={(v) => set(i, { anschlusszins: v })} ariaLabel="Anschlusszins" /></label>
            <label><span className="lbl">Sondertilgung (€/Jahr)</span><ZahlInput value={d.sondertilgung} onChange={(v) => set(i, { sondertilgung: v })} ariaLabel="Sondertilgung" /></label>
            <label><span className="lbl">Tilgungsfrei (Monate)</span><ZahlInput value={String(d.tilgungsfreiMonate)} onChange={(v) => set(i, { tilgungsfreiMonate: Math.round(Number(v ?? 0)) })} ariaLabel="Tilgungsfreie Monate" /></label>
            <label><span className="lbl">Quelle</span><input className="inp" value={d.quelle} onChange={(e) => set(i, { quelle: e.target.value })} /></label>
          </div>
          {aufgeloest[i] && <div className="mt-2 text-xs text-muted">Monatsrate anfangs: <b>{fmtEuro(monatsrate(aufgeloest[i]))}</b></div>}
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-2">
        <button className="btn" onClick={() => onChange([...darlehen, { name: `Darlehen ${darlehen.length + 1}`, typ: "kfw", rest: false, betrag: "0", sollzins: "0.03", tilgung: "0.02", zinsbindungJahre: 10, anschlusszins: null, sondertilgung: null, tilgungsfreiMonate: 0, quelle: "", status: "geschätzt" }])}>+ Darlehen</button>
        {luecke && <span className="text-sm text-bad">{luecke}</span>}
      </div>
    </div>
  );
}
