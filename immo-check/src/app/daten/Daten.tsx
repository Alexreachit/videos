"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { sicherungEinspielen, demoLaden, demoEntfernen } from "../actions";

export function Daten() {
  const router = useRouter();
  const [meldung, setMeldung] = useState("");
  const [modus, setModus] = useState<"ergaenzen" | "ersetzen">("ergaenzen");
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <section className="card space-y-2">
        <h2 className="h2">Export</h2>
        <p className="text-sm text-muted">Alle Objekte mit Kennzahlen und allen Eingaben (inkl. Status und Quelle).</p>
        <div className="flex flex-wrap gap-2">
          <a className="btn" href="/api/export/xlsx">Excel (.xlsx)</a>
          <a className="btn" href="/api/export/csv">CSV (Excel-Format, ;)</a>
        </div>
        <p className="text-xs text-muted">PDF-Bankreport: im jeweiligen Objekt oben rechts.</p>
      </section>
      <section className="card space-y-2">
        <h2 className="h2">Datensicherung</h2>
        <a className="btn" href="/api/export/json">Sicherung herunterladen (JSON)</a>
        <div className="space-y-1 border-t border-line pt-2">
          <div className="flex gap-3 text-sm">
            <label className="flex items-center gap-1"><input type="radio" checked={modus === "ergaenzen"} onChange={() => setModus("ergaenzen")} /> ergänzen</label>
            <label className="flex items-center gap-1"><input type="radio" checked={modus === "ersetzen"} onChange={() => setModus("ersetzen")} /> alles ersetzen (inkl. Profil)</label>
          </div>
          <label className="btn cursor-pointer">Sicherung einspielen…
            <input type="file" accept="application/json" className="hidden" onChange={async (e) => {
              const f = e.target.files?.[0]; if (!f) return;
              if (modus === "ersetzen" && !confirm("Alle vorhandenen Objekte werden gelöscht und durch die Sicherung ersetzt. Fortfahren?")) return;
              const r = await sicherungEinspielen(await f.text(), modus);
              setMeldung(r.ok ? "Sicherung eingespielt." : r.fehler.join(" · "));
              router.refresh();
            }} />
          </label>
        </div>
      </section>
      <section className="card space-y-2">
        <h2 className="h2">Demo-Objekte</h2>
        <p className="text-sm text-muted">3 Beispielobjekte mit erfundenen Werten (Leipzig, Halle, Zeitz), klar als DEMO markiert.</p>
        <div className="flex gap-2">
          <button className="btn" onClick={async () => { await demoLaden(); setMeldung("Demo-Objekte geladen."); router.refresh(); }}>Demo laden / zurücksetzen</button>
          <button className="btn text-bad" onClick={async () => { await demoEntfernen(); setMeldung("Demo-Objekte entfernt."); router.refresh(); }}>Demo entfernen</button>
        </div>
      </section>
      {meldung && <p className="text-sm md:col-span-2">{meldung}</p>}
    </div>
  );
}
