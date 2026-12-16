"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Analyse } from "@/lib/analyse";
import { d } from "@/lib/calc/decimal";
import { jahresSummen } from "@/lib/calc/darlehen";
import { fmtEuro } from "@/lib/format";
import { JahresLinien } from "../charts";
import { ZahlInput } from "../ui";
import { checklisteAnlegen, checklistePunkt, checklisteNeu, istSpeichern, istLoeschen } from "@/app/actions";

export interface ChecklistPlain { id: string; typ: string; text: string; erledigt: boolean; notiz: string }
export interface IstPlain { id: string; monat: string; miete: string; kosten: string; notiz: string }

const TYPEN = [["besichtigung", "Besichtigung"], ["unterlagen", "Unterlagen"], ["notar", "Notartermin"]] as const;

export function ChecklistenTab({ id, items }: { id?: string; items: ChecklistPlain[] }) {
  const router = useRouter();
  const [lokal, setLokal] = useState(items);
  const [neu, setNeu] = useState<Record<string, string>>({});
  if (!id) return <p className="text-sm text-muted">Bitte das Objekt zuerst speichern.</p>;
  return (
    <div className="grid gap-3 lg:grid-cols-3">
      {TYPEN.map(([typ, label]) => {
        const liste = lokal.filter((x) => x.typ === typ);
        const fertig = liste.filter((x) => x.erledigt).length;
        return (
          <div key={typ} className="card space-y-2">
            <h3 className="font-semibold">{label} <span className="text-xs text-muted">{fertig}/{liste.length}</span></h3>
            {!liste.length && <button className="btn" onClick={async () => { await checklisteAnlegen(id, typ); router.refresh(); location.reload(); }}>Standardliste anlegen</button>}
            {liste.map((x) => (
              <div key={x.id} className="text-sm">
                <label className="flex items-start gap-2">
                  <input type="checkbox" className="mt-1" checked={x.erledigt} onChange={async (e) => {
                    setLokal(lokal.map((y) => (y.id === x.id ? { ...y, erledigt: e.target.checked } : y)));
                    await checklistePunkt(x.id, { erledigt: e.target.checked });
                  }} />
                  <span className={x.erledigt ? "text-muted line-through" : ""}>{x.text}</span>
                </label>
                <input className="inp mt-1 text-xs" placeholder="Notiz" defaultValue={x.notiz} onBlur={(e) => checklistePunkt(x.id, { notiz: e.target.value })} />
              </div>
            ))}
            {liste.length > 0 && (
              <div className="flex gap-1">
                <input className="inp text-xs" placeholder="Eigener Punkt" value={neu[typ] ?? ""} onChange={(e) => setNeu({ ...neu, [typ]: e.target.value })} />
                <button className="btn px-2 text-xs" onClick={async () => { await checklisteNeu(id, typ, neu[typ] ?? ""); setNeu({ ...neu, [typ]: "" }); location.reload(); }}>+</button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function NachKaufTab({ id, a, ist }: { id?: string; a: Analyse; ist: IstPlain[] }) {
  const router = useRouter();
  const [monat, setMonat] = useState(new Date().toISOString().slice(0, 7));
  const [miete, setMiete] = useState<string | null>(null);
  const [kosten, setKosten] = useState<string | null>(null);
  const [notiz, setNotiz] = useState("");
  const [fehler, setFehler] = useState("");
  if (!id) return <p className="text-sm text-muted">Bitte das Objekt zuerst speichern.</p>;
  const b = a.kz.basis;
  const sortiert = [...ist].sort((x, y) => x.monat.localeCompare(y.monat));
  const jahre = Math.max(1, Math.ceil(sortiert.length / 12));
  const dl = jahresSummen(b.darlehen, jahre);
  const planMiete = b.jahresmiete.div(12);
  const planKosten = b.nichtUmlagefaehig.div(12);
  let kumPlan = d(0), kumIst = d(0);
  const zeilen = sortiert.map((x, i) => {
    const j = Math.floor(i / 12);
    const rate = dl[j].zinsen.plus(dl[j].tilgung).div(12);
    const cfPlan = planMiete.times(d(1).minus(d(a.kx.input.mietausfallQuote))).minus(planKosten).minus(rate);
    const cfIst = d(x.miete).minus(d(x.kosten)).minus(rate);
    kumPlan = kumPlan.plus(cfPlan); kumIst = kumIst.plus(cfIst);
    return { ...x, rate, cfPlan, cfIst, kumPlan, kumIst, nr: i + 1 };
  });
  return (
    <div className="space-y-4">
      <div className="card space-y-2">
        <h3 className="font-semibold">Ist-Werte erfassen</h3>
        <p className="text-xs text-muted">Miete = tatsächlich eingegangene Kaltmiete; Kosten = nicht umlagefähige Kosten inkl. Reparaturen. Die Kreditrate wird aus dem Tilgungsplan übernommen.</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          <label><span className="lbl">Monat</span><input type="month" className="inp" value={monat} onChange={(e) => setMonat(e.target.value)} /></label>
          <label><span className="lbl">Miete Ist (€)</span><ZahlInput value={miete} onChange={setMiete} placeholder={planMiete.toFixed(2).replace(".", ",")} /></label>
          <label><span className="lbl">Kosten Ist (€)</span><ZahlInput value={kosten} onChange={setKosten} placeholder={planKosten.toFixed(2).replace(".", ",")} /></label>
          <label><span className="lbl">Notiz</span><input className="inp" value={notiz} onChange={(e) => setNotiz(e.target.value)} /></label>
          <button className="btn-primary self-end" onClick={async () => {
            const r = await istSpeichern(id, monat, miete, kosten, notiz);
            if (r.ok) { setFehler(""); router.refresh(); } else setFehler(r.fehler.join(", "));
          }}>Speichern</button>
        </div>
        {fehler && <p className="text-xs text-bad">{fehler}</p>}
      </div>
      {zeilen.length > 0 ? (
        <>
          <div className="card"><h3 className="mb-1 font-semibold">Kumulierter Cashflow vor Steuern: Plan vs. Ist</h3>
            <JahresLinien daten={zeilen.map((z) => ({ jahr: z.nr, plan: Math.round(z.kumPlan.toNumber()), ist: Math.round(z.kumIst.toNumber()) }))} nulllinie serien={[{ key: "plan", label: "Plan", farbe: "var(--s1)", gestrichelt: true }, { key: "ist", label: "Ist", farbe: "var(--s2)" }]} />
            <p className="text-[11px] text-muted">x-Achse: Monat seit Beginn der Erfassung (J = laufende Nummer).</p>
          </div>
          <div className="card overflow-x-auto">
            <table className="tbl text-xs"><thead><tr><th>Monat</th><th className="text-right">Miete Plan</th><th className="text-right">Miete Ist</th><th className="text-right">Kosten Plan</th><th className="text-right">Kosten Ist</th><th className="text-right">Rate</th><th className="text-right">CF Plan</th><th className="text-right">CF Ist</th><th className="text-right">Abw.</th><th>Notiz</th><th></th></tr></thead>
              <tbody>{zeilen.map((z) => (
                <tr key={z.id}><td>{z.monat}</td><td className="text-right">{fmtEuro(planMiete)}</td><td className="text-right">{fmtEuro(z.miete)}</td><td className="text-right">{fmtEuro(planKosten)}</td><td className="text-right">{fmtEuro(z.kosten)}</td><td className="text-right">{fmtEuro(z.rate)}</td><td className="text-right">{fmtEuro(z.cfPlan)}</td><td className="text-right">{fmtEuro(z.cfIst)}</td><td className={`text-right ${z.cfIst.lt(z.cfPlan) ? "text-bad" : "text-good"}`}>{fmtEuro(z.cfIst.minus(z.cfPlan))}</td><td>{z.notiz}</td>
                  <td><button className="text-bad" aria-label="Löschen" onClick={async () => { await istLoeschen(z.id, id); router.refresh(); }}>✕</button></td></tr>
              ))}</tbody></table>
          </div>
        </>
      ) : <p className="text-sm text-muted">Noch keine Ist-Werte erfasst.</p>}
    </div>
  );
}
