"use client";
import { useState } from "react";
import { FeldZeile } from "@/components/FeldZeile";
import { PROFIL_FELDER } from "@/lib/mapping";
import { leer, type FeldMap } from "@/lib/felder";
import type { BewertungsConfig, Gewichte } from "@/lib/calc/bewertung";
import { profilSpeichern } from "../actions";

const GEWICHT_LABEL: Record<keyof Gewichte, string> = {
  cashflowRendite: "Cashflow/Rendite", standort: "Standort", zustandEnergie: "Zustand/Energie",
  finanzierungsrisiko: "Finanzierungsrisiko", mietpotenzial: "Mietpotenzial", datenqualitaet: "Datenqualität",
};

export function ProfilForm({ felder: start, config: startCfg }: { felder: FeldMap; config: BewertungsConfig }) {
  const [felder, setFelder] = useState(start);
  const [cfg, setCfg] = useState(startCfg);
  const [meldung, setMeldung] = useState<string | null>(null);
  const summe = Object.values(cfg.gewichte).reduce((a, b) => a + b, 0);
  return (
    <div className="space-y-4">
      <section className="card">
        <h2 className="h2 mb-1">Mein Profil</h2>
        <p className="mb-2 text-xs text-muted">Startwerte aus deinen Angaben. Annahmen sind „geschätzt“ – bitte mit echten Werten ersetzen.</p>
        {PROFIL_FELDER.map((f) => (
          <FeldZeile key={f.key} label={f.label} typ={f.typ} wert={felder[f.key] ?? leer()} onChange={(w) => setFelder({ ...felder, [f.key]: w })} />
        ))}
      </section>
      <section className="card space-y-3">
        <h2 className="h2">Bewertung: Gewichte und Schwellen</h2>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {(Object.keys(cfg.gewichte) as (keyof Gewichte)[]).map((k) => (
            <label key={k} className="block"><span className="lbl">{GEWICHT_LABEL[k]}</span>
              <input type="number" min={0} max={100} className="inp" value={cfg.gewichte[k]} onChange={(e) => setCfg({ ...cfg, gewichte: { ...cfg.gewichte, [k]: Math.max(0, Math.min(100, Number(e.target.value) || 0)) } })} />
            </label>
          ))}
        </div>
        <p className={`text-xs ${summe === 100 ? "text-muted" : "text-warn"}`}>Summe {summe} (wird auf 100 normiert)</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <label><span className="lbl">Grün ab Score</span><input type="number" className="inp" value={cfg.gruen.minScore} onChange={(e) => setCfg({ ...cfg, gruen: { ...cfg.gruen, minScore: Number(e.target.value) } })} /></label>
          <label><span className="lbl">Reserve im Stress mind. (Monate)</span><input type="number" className="inp" value={cfg.gruen.stressReserveMonateMin} onChange={(e) => setCfg({ ...cfg, gruen: { ...cfg.gruen, stressReserveMonateMin: Number(e.target.value) } })} /></label>
          <label><span className="lbl">K.-o. DSCR unter</span><input className="inp" value={cfg.ko.dscrUnter} onChange={(e) => setCfg({ ...cfg, ko: { ...cfg.ko, dscrUnter: e.target.value.replace(",", ".") } })} /></label>
          <label><span className="lbl">K.-o. Beleihung über (z. B. 1.15)</span><input className="inp" value={cfg.ko.beleihungUeber} onChange={(e) => setCfg({ ...cfg, ko: { ...cfg.ko, beleihungUeber: e.target.value.replace(",", ".") } })} /></label>
        </div>
      </section>
      <div className="flex items-center gap-3">
        <button className="btn-primary" onClick={async () => {
          const r = await profilSpeichern(felder, cfg);
          setMeldung(r.ok ? "Gespeichert." : r.fehler.join(", "));
        }}>Profil speichern</button>
        {meldung && <span className="text-sm">{meldung}</span>}
      </div>
    </div>
  );
}
