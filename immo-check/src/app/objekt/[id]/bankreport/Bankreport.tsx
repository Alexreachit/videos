"use client";
import Link from "next/link";
import type { ObjektPlain } from "@/lib/repo";
import type { BewertungsConfig } from "@/lib/calc/bewertung";
import { FELD, type FeldMap } from "@/lib/felder";
import { analysiere } from "@/lib/analyse";
import { prognose } from "@/lib/calc/prognose";
import { stresstestEinzeln } from "@/lib/calc/stress";
import { monatsrate } from "@/lib/calc/darlehen";
import { fmtEuro, fmtPct, fmtNum } from "@/lib/format";
import { fmtKennzahl } from "@/components/Metric";

export function Bankreport({ o, profil, config }: { o: ObjektPlain; profil: FeldMap; config: BewertungsConfig }) {
  const a = analysiere(o.felder, o.darlehen, profil, config);
  const b = a.kz.basis, k = a.kz.k;
  const pr = prognose(a.kx.input, 10);
  const stress = stresstestEinzeln(a.kx.input, a.kx.reserve);
  const v = (key: string) => {
    const f = o.felder[key];
    if (!f || f.value === null || f.status === "fehlt") return "–";
    const t = FELD[key]?.typ;
    const s = t === "geld" ? fmtEuro(f.value) : t === "prozent" ? fmtPct(f.value) : t === "zahl" ? fmtNum(f.value).replace(/,00$/, "") : f.value === "true" ? "ja" : f.value === "false" ? "nein" : f.value;
    return f.status === "geschätzt" ? `${s} (geschätzt)` : s;
  };
  const stamm = ["adresse", "plz", "ort", "objektart", "baujahr", "wohnflaeche", "zimmer", "etage", "zustand", "energieKlasse", "energieKennwert", "heizungsart", "vermietet", "mietbeginn", "kaltmieteIst", "marktmiete", "hausgeldNichtUmlagefaehig", "hausgeldUmlagefaehig", "erhaltungsruecklageHoehe", "miteigentumsanteil"];
  return (
    <div className="mx-auto max-w-3xl space-y-4 bg-card p-4 text-sm print:max-w-none print:p-0">
      <div className="no-print flex gap-2"><button className="btn-primary" onClick={() => print()}>Drucken / als PDF speichern</button><Link className="btn" href={`/objekt/${o.id}`}>Zurück</Link></div>
      {o.isDemo && <p className="rounded border-2 border-warn p-2 font-bold text-warn">DEMO – alle Werte erfunden, nicht zur Vorlage bei einer Bank.</p>}
      <header className="border-b border-line pb-2">
        <h1 className="text-xl font-bold">Objekt- und Finanzierungsübersicht</h1>
        <p>{o.name} · Stand {new Date().toLocaleDateString("de-DE")}</p>
      </header>
      <section><h2 className="mb-1 font-semibold">Objekt</h2>
        <table className="tbl"><tbody>{stamm.map((s) => <tr key={s}><td className="w-1/2">{FELD[s].label}{FELD[s].einheit ? ` (${FELD[s].einheit})` : ""}</td><td>{v(s)}</td></tr>)}</tbody></table>
      </section>
      <section><h2 className="mb-1 font-semibold">Investition und Finanzierung</h2>
        <table className="tbl"><tbody>
          <tr><td>Kaufpreis</td><td className="text-right">{fmtEuro(b.kaufpreis)}</td></tr>
          {b.nebenkostenPosten.map((p) => <tr key={p.label}><td>{p.label}{p.satz ? ` (${fmtPct(p.satz)})` : ""}</td><td className="text-right">{fmtEuro(p.betrag)}</td></tr>)}
          <tr><td>Sanierung / Möbel / Sonstiges</td><td className="text-right">{fmtEuro(b.sanierung.plus(b.moebel).plus(b.sonstigeKaufkosten))}</td></tr>
          <tr className="font-semibold"><td>Gesamtinvestition</td><td className="text-right">{fmtEuro(b.gesamtkosten)}</td></tr>
          <tr><td>Eigenkapital</td><td className="text-right">{fmtEuro(b.eigenkapital)}</td></tr>
          {b.darlehen.map((x) => <tr key={x.name}><td>{x.name}: {fmtPct(x.sollzins)} Zins, {fmtPct(x.tilgung)} Tilgung, {x.zinsbindungJahre} J. Zinsbindung</td><td className="text-right">{fmtEuro(x.betrag)} · Rate {fmtEuro(monatsrate(x))}/Monat</td></tr>)}
        </tbody></table>
      </section>
      <section><h2 className="mb-1 font-semibold">Kennzahlen (1. Jahr)</h2>
        <table className="tbl"><tbody>
          <tr><td>Jahreskaltmiete</td><td className="text-right">{fmtEuro(b.jahresmiete)}</td></tr>
          {[k.bruttomietrendite, k.kaufpreisfaktor, k.noi, k.nettomietrendite, k.kapitaldienst, k.dscr, k.cashflowVorSteuern, k.steuerlichesErgebnis, k.cashflowNachSteuern, k.beleihungsauslauf].map((x) => (
            <tr key={x.key}><td>{x.label}<div className="text-[10px] text-muted">{x.formel}</div></td><td className="text-right">{fmtKennzahl(x)}</td></tr>
          ))}
        </tbody></table>
      </section>
      <section><h2 className="mb-1 font-semibold">10-Jahres-Prognose</h2>
        <table className="tbl text-xs"><thead><tr><th>Jahr</th><th className="text-right">Miete eff.</th><th className="text-right">Zinsen</th><th className="text-right">Tilgung</th><th className="text-right">CF v. St.</th><th className="text-right">Restschuld</th></tr></thead>
          <tbody>{pr.map((j) => <tr key={j.jahr}><td>{j.jahr}</td><td className="text-right">{fmtNum(j.miete, 0)}</td><td className="text-right">{fmtNum(j.zinsen, 0)}</td><td className="text-right">{fmtNum(j.tilgung, 0)}</td><td className="text-right">{fmtNum(j.cashflowVorSteuern, 0)}</td><td className="text-right">{fmtNum(j.restschuld, 0)}</td></tr>)}</tbody></table>
      </section>
      <section><h2 className="mb-1 font-semibold">Stresstest</h2>
        <table className="tbl text-xs"><thead><tr><th>Szenario</th><th className="text-right">CF/Monat</th><th className="text-right">Einmalig</th><th className="text-right">DSCR</th></tr></thead>
          <tbody>{stress.map((s) => <tr key={s.key}><td>{s.label}</td><td className="text-right">{fmtEuro(s.ergebnis.cashflowMonat)}</td><td className="text-right">{fmtEuro(s.ergebnis.einmalbelastung, 0)}</td><td className="text-right">{fmtNum(s.ergebnis.dscr)}</td></tr>)}</tbody></table>
      </section>
      <section className="text-xs text-muted">
        <p>Annahmen: Mietausfall {fmtPct(a.kx.input.mietausfallQuote)}, Mietsteigerung {fmtPct(a.kx.input.prognose.mietsteigerung)} p. a., Kostensteigerung {fmtPct(a.kx.input.prognose.kostensteigerung)} p. a. Mit „(geschätzt)“ markierte Werte sind nicht belegt.</p>
        <p>Erstellt mit Immo-Check. Ersetzt keine Steuer-, Rechts- oder Finanzberatung.</p>
      </section>
    </div>
  );
}
