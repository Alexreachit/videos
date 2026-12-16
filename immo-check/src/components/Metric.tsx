"use client";
import { useState } from "react";
import type { Kennzahl } from "@/lib/calc/types";
import { fmtEuro, fmtPct, fmtNum } from "@/lib/format";
import { Dialog } from "./ui";

export function fmtKennzahl(k: Kennzahl) {
  if (k.wert === null) return "–";
  switch (k.einheit) {
    case "€": return fmtEuro(k.wert);
    case "%": return fmtPct(k.wert);
    case "€/m²": return `${fmtNum(k.wert)} €/m²`;
    default: return fmtNum(k.wert);
  }
}

/** Kennzahl-Kachel: Klick zeigt Formel und eingesetzte Werte. */
export function Metric({ k, ton, gross }: { k: Kennzahl; ton?: "good" | "bad" | "warn"; gross?: boolean }) {
  const [open, setOpen] = useState(false);
  const farbe = ton === "good" ? "text-good" : ton === "bad" ? "text-bad" : ton === "warn" ? "text-warn" : "";
  return (
    <>
      <button onClick={() => setOpen(true)} className="card w-full p-3 text-left transition hover:border-accent" title="Formel anzeigen">
        <div className="lbl flex justify-between gap-1"><span>{k.label}</span><span aria-hidden>ⓘ</span></div>
        <div className={`${gross ? "text-2xl" : "text-lg"} font-bold ${farbe}`}>{fmtKennzahl(k)}</div>
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} title={k.label}>
        <div className="lbl">Formel</div>
        <p className="mb-3 font-mono text-sm">{k.label} = {k.formel}</p>
        <div className="lbl">Eingesetzte Werte</div>
        <table className="tbl mb-3"><tbody>
          {k.werte.map((w, i) => <tr key={i}><td>{w.label}</td><td className="text-right font-mono">{w.wert}</td></tr>)}
        </tbody></table>
        <div className="flex justify-between border-t border-line pt-2 font-semibold"><span>Ergebnis</span><span className="font-mono">{fmtKennzahl(k)}</span></div>
      </Dialog>
    </>
  );
}
