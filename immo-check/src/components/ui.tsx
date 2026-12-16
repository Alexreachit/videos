"use client";
import { useEffect, useState } from "react";
import Decimal from "decimal.js";
import { parseDe, fmtNum } from "@/lib/format";
import type { DatenStatus } from "@/lib/calc/types";
import type { Ampel } from "@/lib/calc/bewertung";

export function StatusBadge({ s }: { s: DatenStatus }) {
  const cls = s === "belegt" ? "border-good text-good" : s === "geschätzt" ? "border-warn text-warn" : "border-bad text-bad";
  const icon = s === "belegt" ? "✓" : s === "geschätzt" ? "≈" : "!";
  return <span className={`inline-flex items-center gap-0.5 rounded border px-1 text-[10px] font-semibold ${cls}`} title={`Status: ${s}`}>{icon} {s}</span>;
}

export const AMPEL_TEXT: Record<Ampel, string> = { gruen: "Grün – lohnt sich", gelb: "Gelb – nur mit Verhandlung/offenen Punkten", rot: "Rot – Ziele verfehlt oder K.-o." };

export function AmpelBadge({ a, score, klein }: { a: Ampel; score?: number; klein?: boolean }) {
  const cls = a === "gruen" ? "bg-good" : a === "gelb" ? "bg-warn" : "bg-bad";
  const icon = a === "gruen" ? "●" : a === "gelb" ? "▲" : "✕";
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`inline-flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-xs font-bold text-white dark:text-black ${cls}`}>{icon}</span>
      <span className={klein ? "text-xs" : "text-sm font-semibold"}>{klein ? (a === "gruen" ? "Grün" : a === "gelb" ? "Gelb" : "Rot") : AMPEL_TEXT[a]}{score !== undefined ? ` · Score ${score}` : ""}</span>
    </span>
  );
}

/** Zahlfeld mit deutscher Eingabe. `prozent`: Anzeige in %, gespeichert als Dezimalbruch. */
export function ZahlInput({ value, onChange, prozent, placeholder, className, ariaLabel }: {
  value: string | null; onChange: (v: string | null) => void; prozent?: boolean; placeholder?: string; className?: string; ariaLabel?: string;
}) {
  const toText = (v: string | null) => (v === null || v === "" ? "" : prozent ? fmtNum(new Decimal(v).times(100), 4).replace(/,?0+$/, "") : fmtNum(v, 2).replace(/\./g, "").replace(/,00$/, ""));
  const [text, setText] = useState(toText(value));
  const [fehler, setFehler] = useState(false);
  useEffect(() => {
    // externe Änderungen übernehmen, wenn sie vom Text abweichen
    const p = parseDe(text);
    const cur = p === null ? null : prozent ? new Decimal(p).div(100).toString() : p;
    if ((cur ?? "") !== (value ?? "") && !(cur && value && new Decimal(cur).eq(value))) setText(toText(value));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return (
    <div className="relative">
      <input
        inputMode="decimal"
        aria-label={ariaLabel}
        className={`inp pr-7 text-right ${fehler ? "border-bad" : ""} ${className ?? ""}`}
        value={text}
        placeholder={placeholder}
        onChange={(e) => {
          setText(e.target.value);
          if (e.target.value.trim() === "") { setFehler(false); onChange(null); return; }
          const p = parseDe(e.target.value);
          setFehler(p === null);
          if (p !== null) onChange(prozent ? new Decimal(p).div(100).toString() : p);
        }}
      />
      {prozent && <span className="pointer-events-none absolute right-2 top-1.5 text-sm text-muted">%</span>}
      {fehler && <span className="text-[10px] text-bad">Ungültige Zahl</span>}
    </div>
  );
}

export function Dialog({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-2 sm:items-center" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} className="card max-h-[85vh] w-full max-w-lg overflow-auto shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-2 flex items-start justify-between gap-2">
          <h3 className="h2">{title}</h3>
          <button className="btn px-2 py-0.5" onClick={onClose} aria-label="Schließen">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}
