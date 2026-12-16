"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ZahlInput } from "@/components/ui";
import { ErgebnisKopf } from "@/components/ErgebnisKopf";
import { analysiere } from "@/lib/analyse";
import { BUNDESLAENDER, type FeldMap } from "@/lib/felder";
import { startFelder, startDarlehen, heuteIso, RECHT } from "@/lib/mapping";
import type { BewertungsConfig } from "@/lib/calc/bewertung";
import { fmtPct, fmtEuro } from "@/lib/format";
import { objektAusSchnellcheck } from "../actions";

export function Schnellcheck({ profil, config }: { profil: FeldMap; config: BewertungsConfig }) {
  const [preis, setPreis] = useState<string | null>(null);
  const [flaeche, setFlaeche] = useState<string | null>(null);
  const [miete, setMiete] = useState<string | null>(null);
  const [hausgeld, setHausgeld] = useState<string | null>(null);
  const [land, setLand] = useState("SN");
  const [zins, setZins] = useState<string | null>(profil.standardZins?.value ?? "0.043");
  const [name, setName] = useState("");
  const [fehler, setFehler] = useState<string[]>([]);
  const router = useRouter();

  const werte: FeldMap = useMemo(() => {
    const e = (v: string | null) => ({ value: v, quelle: "Schnellcheck-Eingabe", datum: heuteIso(), status: v === null ? ("fehlt" as const) : ("belegt" as const) });
    return { kaufpreis: e(preis), wohnflaeche: e(flaeche), kaltmieteIst: e(miete), hausgeldNichtUmlagefaehig: e(hausgeld), bundesland: e(land) };
  }, [preis, flaeche, miete, hausgeld, land]);

  const analyse = useMemo(() => {
    if (!preis || !miete) return null;
    const felder = { ...startFelder(profil), ...werte };
    const dl = { ...startDarlehen(profil), sollzins: zins ?? "0" };
    return analysiere(felder, [dl], profil, config);
  }, [werte, zins, profil, config, preis, miete]);

  const annahmen = useMemo(() => {
    const f = startFelder(profil);
    const d = startDarlehen(profil);
    const l = (RECHT.grunderwerbsteuer.laender as Record<string, { satz: string }>)[land];
    return [
      `Grunderwerbsteuer ${land}: ${fmtPct(l?.satz)} (config/recht.json)`,
      `Notar ${fmtPct(f.notarSatz.value)}, Grundbuch ${fmtPct(f.grundbuchSatz.value)}, Makler ${fmtPct(f.maklerSatz.value)} – geschätzt`,
      `Eigenkapitaleinsatz ${fmtEuro(f.eigenkapital.value, 0)} (Profil), Rest finanziert`,
      `Tilgung ${fmtPct(d.tilgung)}, Zinsbindung ${d.zinsbindungJahre} Jahre – geschätzt`,
      `Mietausfallwagnis ${fmtPct(f.mietausfallQuote.value)}; Ziel-Check mit ${fmtPct(profil.zielMietausfall?.value)} Leerstand`,
      `Gebäudeanteil ${fmtPct(f.gebaeudeAnteil.value, 0)}, AfA 2 % (Baujahr unbekannt), Grenzsteuersatz ${fmtPct(profil.grenzsteuersatz?.value, 0)} (${profil.grenzsteuersatz?.status})`,
      "Keine Instandhaltung fürs Sondereigentum, keine Mietverwaltung angesetzt",
    ];
  }, [profil, land]);

  return (
    <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
      <div className="card space-y-3 self-start">
        <label className="block"><span className="lbl">Kaufpreis (€)</span><ZahlInput value={preis} onChange={setPreis} placeholder="z. B. 120.000" ariaLabel="Kaufpreis" /></label>
        <label className="block"><span className="lbl">Wohnfläche (m²)</span><ZahlInput value={flaeche} onChange={setFlaeche} placeholder="z. B. 60" ariaLabel="Wohnfläche" /></label>
        <label className="block"><span className="lbl">Kaltmiete (€/Monat)</span><ZahlInput value={miete} onChange={setMiete} placeholder="z. B. 480" ariaLabel="Kaltmiete" /></label>
        <label className="block"><span className="lbl">Hausgeld nicht umlagefähig (€/Monat)</span><ZahlInput value={hausgeld} onChange={setHausgeld} placeholder="z. B. 90" ariaLabel="Hausgeld" /></label>
        <label className="block"><span className="lbl">Bundesland</span>
          <select className="inp" value={land} onChange={(e) => setLand(e.target.value)}>
            {BUNDESLAENDER.map((b) => <option key={b} value={b}>{(RECHT.grunderwerbsteuer.laender as Record<string, { name: string }>)[b].name}</option>)}
          </select>
        </label>
        <label className="block"><span className="lbl">Sollzins</span><ZahlInput value={zins} onChange={setZins} prozent ariaLabel="Sollzins" /></label>
        <details className="text-xs text-muted"><summary className="cursor-pointer">Annahmen ({annahmen.length})</summary>
          <ul className="mt-1 list-disc pl-4">{annahmen.map((a) => <li key={a}>{a}</li>)}</ul>
        </details>
        <div className="space-y-2 border-t border-line pt-3">
          <input className="inp" placeholder="Name für das Objekt" value={name} onChange={(e) => setName(e.target.value)} />
          <button className="btn-primary w-full" disabled={!analyse} onClick={async () => {
            const r = await objektAusSchnellcheck(name || `Schnellcheck ${new Date().toLocaleDateString("de-DE")}`, werte, zins);
            if (r.ok) router.push(`/objekt/${r.id}`); else setFehler(r.fehler);
          }}>Als Objekt speichern & Detailanalyse</button>
          {fehler.map((f) => <p key={f} className="text-xs text-bad">{f}</p>)}
        </div>
      </div>
      <div>{analyse ? <ErgebnisKopf a={analyse} /> : <div className="card text-sm text-muted">Bitte mindestens Kaufpreis und Kaltmiete eingeben.</div>}</div>
    </div>
  );
}
