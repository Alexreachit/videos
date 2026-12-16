"use client";
import type { Analyse } from "@/lib/analyse";
import { fmtEuro, fmtPct } from "@/lib/format";
import { FELD } from "@/lib/felder";
import { Metric } from "./Metric";
import { AmpelBadge } from "./ui";

/** Ampel, Begründung und Kern-Kennzahlen – gemeinsam für Schnellcheck und Detailanalyse. */
export function ErgebnisKopf({ a }: { a: Analyse }) {
  const { kz, bew, breakEven, kx } = a;
  const k = kz.k;
  const ton = (x: { wert: { gte: (n: number) => boolean } | null }) => (x.wert === null ? undefined : x.wert.gte(0) ? "good" : "bad");
  const kp = kz.basis.kaufpreis;
  return (
    <div className="space-y-3">
      <div className="card space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <AmpelBadge a={bew.ampel} score={bew.score} />
          {bew.zielpreis && (
            <div className="text-sm">
              Max. Kaufpreis für deine Ziele: <b>{fmtEuro(bew.zielpreis, 0)}</b>
              {kp.gt(0) && <span className={bew.zielpreis.gte(kp) ? "text-good" : "text-bad"}> ({bew.zielpreis.gte(kp) ? "+" : "−"}{fmtPct(bew.zielpreis.minus(kp).abs().div(kp), 1)} ggü. Kaufpreis)</span>}
            </div>
          )}
        </div>
        <ul className="list-disc pl-5 text-sm">
          {bew.ko.map((x) => <li key={x} className="text-bad">K.-o.: {x}</li>)}
          {bew.begruendung.map((x) => <li key={x}>{x}</li>)}
        </ul>
        {bew.zielDetails.length > 0 && (
          <div className="flex flex-wrap gap-2 text-xs">
            {bew.zielDetails.map((z) => (
              <span key={z.label} className={`rounded border px-2 py-0.5 ${z.ok ? "border-good" : "border-bad"}`}>
                {z.ok ? "✓" : "✕"} {z.label}: <b>{z.ist}</b> (Ziel {z.ziel})
              </span>
            ))}
          </div>
        )}
        {(bew.fehlendePflichtfelder.length > 0 || kx.warnungen.length > 0) && (
          <details className="text-sm">
            <summary className="cursor-pointer text-warn">Offene Punkte: {bew.fehlendePflichtfelder.length} Pflichtfelder fehlen, {kx.warnungen.length} Warnungen</summary>
            <ul className="mt-1 list-disc pl-5">
              {bew.fehlendePflichtfelder.map((f) => <li key={f}>fehlt: {FELD[f]?.label ?? (f === "zins" ? "Sollzins (Darlehen)" : f === "tilgung" ? "Tilgung (Darlehen)" : f)}</li>)}
              {bew.geschaetztePflichtfelder.map((f) => <li key={f} className="text-muted">geschätzt: {FELD[f]?.label ?? f}</li>)}
              {kx.warnungen.map((w) => <li key={w} className="text-warn">{w}</li>)}
            </ul>
          </details>
        )}
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Metric k={k.cashflowVorSteuernMonat} ton={ton(k.cashflowVorSteuernMonat)} gross />
        <Metric k={k.cashflowNachSteuernMonat} ton={ton(k.cashflowNachSteuernMonat)} gross />
        <Metric k={k.dscr} ton={k.dscr.wert ? (k.dscr.wert.gte(1) ? "good" : "bad") : undefined} gross />
        <Metric k={k.nettomietrendite} gross />
        <Metric k={k.bruttomietrendite} />
        <Metric k={k.kaufpreisfaktor} />
        <Metric k={k.noi} />
        <Metric k={k.kapitaldienst} />
        <Metric k={k.gesamtkosten} />
        <Metric k={k.steuerlichesErgebnis} />
        <Metric k={k.ekRendite} />
        <Metric k={k.beleihungsauslauf} />
        <Metric k={k.preisProQm} />
        <Metric k={k.mieteProQm} />
        <Metric k={k.afa} />
        <div className="card p-3">
          <div className="lbl">Break-even-Kaltmiete</div>
          <div className="text-lg font-bold">{breakEven ? fmtEuro(breakEven) : "–"}</div>
          <div className="text-[11px] text-muted">für Cashflow 0 bei {fmtPct(kx.input.mietausfallQuote, 0)} Ausfall</div>
        </div>
      </div>
    </div>
  );
}
