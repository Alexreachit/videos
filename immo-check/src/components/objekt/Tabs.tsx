"use client";
import { useMemo, useState } from "react";
import { d } from "@/lib/calc/decimal";
import type { Analyse } from "@/lib/analyse";
import { prognose, verkauf } from "@/lib/calc/prognose";
import { tilgungsplan } from "@/lib/calc/darlehen";
import { stresstest, stresstestEinzeln, stresstestSzenarien, KEIN_STRESS, type StressParameter } from "@/lib/calc/stress";
import { verhandlung } from "@/lib/calc/verhandlung";
import { maxKaufpreise } from "@/lib/calc/ziele";
import { fmtEuro, fmtPct, fmtNum } from "@/lib/format";
import { ortsrecht, RECHT } from "@/lib/mapping";
import type { FeldMap } from "@/lib/felder";
import { JahresLinien, VorzeichenBalken } from "../charts";
import { ZahlInput } from "../ui";

const n = (x: { toNumber: () => number }) => Math.round(x.toNumber() * 100) / 100;

export function PrognoseTab({ a }: { a: Analyse }) {
  const pr = useMemo(() => prognose(a.kx.input, 30), [a]);
  const verkaeufe = useMemo(() => [10, 15, 20, 30].map((j) => verkauf(a.kx.input, j, pr)), [a, pr]);
  const daten = pr.map((p) => ({ jahr: p.jahr, cfv: n(p.cashflowVorSteuern.div(12)), cfn: n(p.cashflowNachSteuern.div(12)), wert: n(p.wert), rest: n(p.restschuld) }));
  const p = a.kx.input.prognose;
  return (
    <div className="space-y-4">
      <p className="text-xs text-muted">Annahmen: Miete {fmtPct(p.mietsteigerung)} p. a., Kosten {fmtPct(p.kostensteigerung)} p. a., Wert {fmtPct(p.wertsteigerung)} p. a., Verkaufskosten {fmtPct(p.verkaufskostenQuote)}. Darlehen aus monatlichem Tilgungsplan inkl. Anschlusszins.</p>
      <div className="card"><h3 className="mb-1 font-semibold">Cashflow pro Monat je Jahr</h3>
        <JahresLinien daten={daten} nulllinie serien={[{ key: "cfv", label: "vor Steuern", farbe: "var(--s1)" }, { key: "cfn", label: "nach Steuern", farbe: "var(--s2)" }]} />
      </div>
      <div className="card"><h3 className="mb-1 font-semibold">Immobilienwert und Restschuld</h3>
        <JahresLinien daten={daten} serien={[{ key: "wert", label: "Wert (Prognose)", farbe: "var(--s1)" }, { key: "rest", label: "Restschuld", farbe: "var(--s2)" }]} />
      </div>
      <div className="card overflow-x-auto"><h3 className="mb-1 font-semibold">Verkauf nach 10/15/20/30 Jahren</h3>
        <table className="tbl"><thead><tr><th>Haltedauer</th><th className="text-right">Verkaufspreis</th><th className="text-right">Restschuld</th><th className="text-right">Steuer Verkauf</th><th className="text-right">Netto-Erlös</th><th className="text-right">Σ Cashflow n. St.</th><th className="text-right">Vermögenszuwachs</th><th className="text-right">IRR</th></tr></thead>
          <tbody>{verkaeufe.map((v) => (
            <tr key={v.jahre}><td>{v.jahre} Jahre</td><td className="text-right">{fmtEuro(v.verkaufspreis, 0)}</td><td className="text-right">{fmtEuro(v.restschuld, 0)}</td><td className="text-right">{v.steuerfrei ? "steuerfrei (§ 23)" : fmtEuro(v.steuerVerkauf, 0)}</td><td className="text-right">{fmtEuro(v.nettoErloes, 0)}</td><td className="text-right">{fmtEuro(v.summeCashflows, 0)}</td><td className="text-right font-semibold">{fmtEuro(v.vermoegenszuwachs, 0)}</td><td className="text-right" title={v.irrHinweis}>{v.irr ? fmtPct(v.irr) : "n/a"}</td></tr>
          ))}</tbody></table>
        {verkaeufe[0].irrHinweis && <p className="mt-1 text-xs text-warn">{verkaeufe[0].irrHinweis}</p>}
        <p className="mt-1 text-xs text-muted">Vermögenszuwachs = Summe Cashflows nach Steuern − Sondertilgungen + Netto-Erlös − eingesetztes Eigenkapital. Wertsteigerung ist hier enthalten, in der EK-Rendite des 1. Jahres nicht.</p>
      </div>
      <div className="card overflow-x-auto"><h3 className="mb-1 font-semibold">Jährliche Prognose</h3>
        <table className="tbl text-xs"><thead><tr><th>Jahr</th><th className="text-right">Miete eff.</th><th className="text-right">Kosten</th><th className="text-right">Zinsen</th><th className="text-right">Tilgung</th><th className="text-right">AfA</th><th className="text-right">Steuer</th><th className="text-right">CF v. St.</th><th className="text-right">CF n. St.</th><th className="text-right">Restschuld</th><th className="text-right">Wert</th></tr></thead>
          <tbody>{pr.map((x) => (
            <tr key={x.jahr}><td>{x.jahr}</td><td className="text-right">{fmtNum(x.miete, 0)}</td><td className="text-right">{fmtNum(x.kosten, 0)}</td><td className="text-right">{fmtNum(x.zinsen, 0)}</td><td className="text-right">{fmtNum(x.tilgung, 0)}</td><td className="text-right">{fmtNum(x.afa, 0)}</td><td className="text-right">{fmtNum(x.steuer, 0)}</td><td className={`text-right ${x.cashflowVorSteuern.lt(0) ? "text-bad" : ""}`}>{fmtNum(x.cashflowVorSteuern, 0)}</td><td className="text-right">{fmtNum(x.cashflowNachSteuern, 0)}</td><td className="text-right">{fmtNum(x.restschuld, 0)}</td><td className="text-right">{fmtNum(x.wert, 0)}</td></tr>
          ))}</tbody></table>
      </div>
    </div>
  );
}

export function FinanzierungTab({ a }: { a: Analyse }) {
  const [monatlich, setMonatlich] = useState(false);
  const plaene = useMemo(() => a.kz.basis.darlehen.map((x) => ({ dl: x, plan: tilgungsplan(x) })), [a]);
  return (
    <div className="space-y-4">
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={monatlich} onChange={(e) => setMonatlich(e.target.checked)} /> monatliche Ansicht</label>
      {plaene.map(({ dl, plan }) => {
        const jahre = [...new Set(plan.map((z) => z.jahr))].map((j) => {
          const z = plan.filter((x) => x.jahr === j);
          const s = (f: (x: (typeof z)[number]) => ReturnType<typeof d>) => z.reduce((acc, x) => acc.plus(f(x)), d(0));
          return { label: `Jahr ${j}`, zins: z[0].zinssatz, rate: s((x) => x.rate), zinsen: s((x) => x.zinsen), tilgung: s((x) => x.tilgung), sonder: s((x) => x.sondertilgung), rest: z[z.length - 1].restschuld };
        });
        const zeilen = monatlich ? plan.map((z) => ({ label: `M${z.monat} (J${z.jahr})`, zins: z.zinssatz, rate: z.rate, zinsen: z.zinsen, tilgung: z.tilgung, sonder: z.sondertilgung, rest: z.restschuld })) : jahre;
        const ende = plan[plan.length - 1];
        return (
          <div key={dl.name} className="card overflow-x-auto">
            <h3 className="font-semibold">{dl.name}: {fmtEuro(dl.betrag, 0)} · {fmtPct(dl.sollzins)} Zins · {fmtPct(dl.tilgung)} Tilgung · {dl.zinsbindungJahre} J. Bindung</h3>
            <p className="mb-2 text-xs text-muted">Restschuld nach Zinsbindung: {fmtEuro(plan.find((z) => z.monat === dl.zinsbindungJahre * 12)?.restschuld ?? ende?.restschuld, 0)} · Volltilgung nach {ende ? `${fmtNum(ende.monat / 12, 1)} Jahren` : "–"}</p>
            <div className="max-h-96 overflow-y-auto">
              <table className="tbl text-xs"><thead className="sticky top-0 bg-card"><tr><th>Zeitraum</th><th className="text-right">Zinssatz</th><th className="text-right">Rate</th><th className="text-right">Zinsen</th><th className="text-right">Tilgung</th><th className="text-right">Sondertilg.</th><th className="text-right">Restschuld</th></tr></thead>
                <tbody>{zeilen.map((z) => <tr key={z.label}><td>{z.label}</td><td className="text-right">{fmtPct(z.zins)}</td><td className="text-right">{fmtNum(z.rate)}</td><td className="text-right">{fmtNum(z.zinsen)}</td><td className="text-right">{fmtNum(z.tilgung)}</td><td className="text-right">{fmtNum(z.sonder)}</td><td className="text-right">{fmtNum(z.rest)}</td></tr>)}</tbody></table>
            </div>
          </div>
        );
      })}
      {!plaene.length && <p className="text-sm text-muted">Keine Darlehen.</p>}
    </div>
  );
}

export function StressTab({ a }: { a: Analyse }) {
  const reserve = a.kx.reserve;
  const [eigen, setEigen] = useState<StressParameter>({ ...KEIN_STRESS });
  const einzel = useMemo(() => stresstestEinzeln(a.kx.input, reserve), [a, reserve]);
  const szen = useMemo(() => stresstestSzenarien(a.kx.input, reserve), [a, reserve]);
  const basis = useMemo(() => stresstest(a.kx.input, KEIN_STRESS, reserve), [a, reserve]);
  const frei = useMemo(() => stresstest(a.kx.input, eigen, reserve), [a, eigen, reserve]);
  const reichweite = (r: ReturnType<typeof stresstest>) => r.reserveReichtNicht ? "reicht nicht" : r.reserveMonate === null ? "dauerhaft" : r.reserveMonate.gt(120) ? "> 10 Jahre" : `${fmtNum(r.reserveMonate, 1)} Monate`;
  const zeile = (label: string, r: ReturnType<typeof stresstest>, extra?: string) => (
    <tr key={label}><td>{label}{extra && <div className="text-[10px] text-muted">{extra}</div>}</td><td className={`text-right ${r.cashflowMonat.lt(0) ? "text-bad" : "text-good"}`}>{fmtEuro(r.cashflowMonat)}</td><td className="text-right">{fmtEuro(r.einmalbelastung, 0)}</td><td className="text-right">{fmtNum(r.dscr)}</td><td className="text-right">{reichweite(r)}</td><td className="text-right">{fmtPct(r.beleihungsauslaufNachStress, 0)}</td></tr>
  );
  const kopf = <thead><tr><th>Szenario</th><th className="text-right">CF/Monat (laufend)</th><th className="text-right">Einmalbelastung</th><th className="text-right">DSCR</th><th className="text-right">Reserve reicht</th><th className="text-right">Beleihung</th></tr></thead>;
  return (
    <div className="space-y-4">
      <p className="text-xs text-muted">Reserve laut Profil: <b>{fmtEuro(reserve, 0)}</b>. Zinsstress wirkt ab dem ersten Jahr nach Ablauf der Zinsbindung; Leerstand und Sonderumlage einmalig. Bei Leerstand trägst du auch die umlagefähigen Nebenkosten.</p>
      <div className="card"><h3 className="mb-1 font-semibold">Cashflow pro Monat unter Stress</h3>
        <VorzeichenBalken daten={[{ label: "Basis", wert: n(basis.cashflowMonat) }, ...einzel.map((e) => ({ label: e.label, wert: n(e.ergebnis.cashflowStressjahr.div(12)) })), ...szen.map((s) => ({ label: s.label, wert: n(s.ergebnis.cashflowStressjahr.div(12)) }))]} />
        <p className="text-[11px] text-muted">Balken: Cashflow im Stressjahr inkl. Einmaleffekte, auf Monate verteilt.</p>
      </div>
      <div className="card overflow-x-auto"><h3 className="mb-1 font-semibold">Einzeltests</h3>
        <table className="tbl">{kopf}<tbody>{zeile("Basis", basis)}{einzel.map((e) => zeile(e.label, e.ergebnis, e.ergebnis.bezugsjahr > 1 ? `gemessen in Jahr ${e.ergebnis.bezugsjahr}` : undefined))}</tbody></table>
      </div>
      <div className="card overflow-x-auto"><h3 className="mb-1 font-semibold">Szenarien</h3>
        <table className="tbl">{kopf}<tbody>{szen.map((s) => zeile(s.label, s.ergebnis, `Zins ${fmtPct(s.p.anschlusszinsDelta, 1)} PP, Leerstand ${s.p.leerstandMonate} M., Miete ${fmtPct(s.p.mieteDelta, 0)}, Kosten ${fmtPct(s.p.kostenDelta, 0)}, einmalig ${fmtEuro(s.p.einmalkosten, 0)}, Wert ${fmtPct(s.p.wertDelta, 0)}`))}</tbody></table>
      </div>
      <div className="card space-y-2"><h3 className="font-semibold">Eigenes Szenario</h3>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-6">
          <label><span className="lbl">Anschlusszins + PP</span><ZahlInput prozent value={String(eigen.anschlusszinsDelta)} onChange={(v) => setEigen({ ...eigen, anschlusszinsDelta: v ?? 0 })} /></label>
          <label><span className="lbl">Leerstand (Monate)</span><ZahlInput value={String(eigen.leerstandMonate)} onChange={(v) => setEigen({ ...eigen, leerstandMonate: Math.max(0, Math.min(12, Number(v ?? 0))) })} /></label>
          <label><span className="lbl">Miete ±</span><ZahlInput prozent value={String(eigen.mieteDelta)} onChange={(v) => setEigen({ ...eigen, mieteDelta: v ?? 0 })} /></label>
          <label><span className="lbl">Kosten ±</span><ZahlInput prozent value={String(eigen.kostenDelta ?? 0)} onChange={(v) => setEigen({ ...eigen, kostenDelta: v ?? 0 })} /></label>
          <label><span className="lbl">Einmalig (€)</span><ZahlInput value={String(eigen.einmalkosten)} onChange={(v) => setEigen({ ...eigen, einmalkosten: v ?? 0 })} /></label>
          <label><span className="lbl">Wert ±</span><ZahlInput prozent value={String(eigen.wertDelta)} onChange={(v) => setEigen({ ...eigen, wertDelta: v ?? 0 })} /></label>
        </div>
        <table className="tbl">{kopf}<tbody>{zeile("Eigenes Szenario", frei, frei.bezugsjahr > 1 ? `gemessen in Jahr ${frei.bezugsjahr}` : undefined)}</tbody></table>
      </div>
    </div>
  );
}

export function VerhandlungTab({ a }: { a: Analyse }) {
  const v = useMemo(() => verhandlung(a.kx.input, a.kx.ziele, a.kx.merkmale, a.kx.verhandlungsdaten), [a]);
  const mp = useMemo(() => maxKaufpreise(a.kx.input, a.kx.ziele), [a]);
  const kp = a.kz.basis.kaufpreis;
  return (
    <div className="space-y-4">
      <div className="grid gap-2 sm:grid-cols-3">
        <div className="card"><div className="lbl">Angebotspreis</div><div className="text-xl font-bold">{fmtEuro(kp, 0)}</div></div>
        <div className="card"><div className="lbl">Zielpreis (deine Ziele)</div><div className={`text-xl font-bold ${v.zielpreis && v.zielpreis.lt(kp) ? "text-bad" : "text-good"}`}>{v.zielpreis ? fmtEuro(v.zielpreis, 0) : "–"}</div>{v.abschlag && <div className="text-xs text-muted">{v.abschlag.gt(0) ? `${fmtPct(v.abschlag, 1)} unter Angebot` : "Angebot liegt bereits darunter"}</div>}</div>
        <div className="card"><div className="lbl">Einstiegsangebot (≈ 5 % unter Zielpreis)</div><div className="text-xl font-bold">{v.einstiegsangebot ? fmtEuro(v.einstiegsangebot, 0) : "–"}</div></div>
      </div>
      <div className="card text-sm"><h3 className="mb-1 font-semibold">Maximalpreise je Ziel</h3>
        <ul className="list-disc pl-5">
          <li>Cashflow-Ziel ({fmtEuro(a.kx.ziele.cashflowMonat ?? 0)}/Monat bei {fmtPct(a.kx.ziele.zielMietausfall ?? a.kx.input.mietausfallQuote, 0)} Leerstand): <b>{mp.cashflow ? fmtEuro(mp.cashflow, 0) : "nicht gesetzt / unerreichbar"}</b></li>
          <li>Nettomietrendite-Ziel: <b>{mp.nettomietrendite ? fmtEuro(mp.nettomietrendite, 0) : "nicht gesetzt"}</b></li>
          <li>DSCR-Ziel: <b>{mp.dscr ? fmtEuro(mp.dscr, 0) : "nicht gesetzt"}</b></li>
        </ul>
        <p className="mt-1 text-xs text-muted">Bei gleichem Eigenkapital; Nebenkosten und Restdarlehen passen sich dem Preis an.</p>
      </div>
      <div className="card text-sm"><h3 className="mb-1 font-semibold">Argumente aus deinen Daten</h3>
        {v.argumente.length ? <ul className="space-y-1">{v.argumente.map((x) => <li key={x.text}><span className={`mr-2 rounded px-1 text-[10px] font-bold ${x.gewicht === "stark" ? "bg-bad text-white" : x.gewicht === "mittel" ? "bg-warn text-white" : "bg-line"}`}>{x.gewicht}</span>{x.text}</li>)}</ul>
          : <p className="text-muted">Keine Argumente ableitbar – mehr Daten erfassen (Energie, WEG, Vergleichspreis, Marktmiete).</p>}
      </div>
    </div>
  );
}

export function UebersichtExtras({ a, felder }: { a: Analyse; felder: FeldMap }) {
  const b = a.kz.basis;
  const ort = ortsrecht(felder.ort?.value) as (Record<string, string | null> & { ort: string }) | null;
  const pr = useMemo(() => prognose(a.kx.input, 30), [a]);
  const daten = pr.map((p) => ({ jahr: p.jahr, cfv: n(p.cashflowVorSteuern.div(12)), cfn: n(p.cashflowNachSteuern.div(12)) }));
  return (
    <div className="grid gap-3 lg:grid-cols-2">
      <div className="card"><h3 className="mb-1 font-semibold">Cashflow pro Monat (30 Jahre)</h3>
        <JahresLinien daten={daten} nulllinie hoehe={220} serien={[{ key: "cfv", label: "vor Steuern", farbe: "var(--s1)" }, { key: "cfn", label: "nach Steuern", farbe: "var(--s2)" }]} />
      </div>
      <div className="card text-sm"><h3 className="mb-1 font-semibold">Kauf & Finanzierung</h3>
        <table className="tbl"><tbody>
          <tr><td>Kaufpreis</td><td className="text-right">{fmtEuro(b.kaufpreis, 0)}</td></tr>
          {b.nebenkostenPosten.map((p) => <tr key={p.label}><td>{p.label} {p.satz && `(${fmtPct(p.satz)})`}</td><td className="text-right">{fmtEuro(p.betrag, 0)}</td></tr>)}
          <tr><td>Sanierung / Möbel / Sonstiges</td><td className="text-right">{fmtEuro(b.sanierung.plus(b.moebel).plus(b.sonstigeKaufkosten), 0)}</td></tr>
          <tr className="font-semibold"><td>Gesamtkosten</td><td className="text-right">{fmtEuro(b.gesamtkosten, 0)}</td></tr>
          <tr><td>Eigenkapital</td><td className="text-right">{fmtEuro(b.eigenkapital, 0)}</td></tr>
          {b.darlehen.map((x) => <tr key={x.name}><td>{x.name}</td><td className="text-right">{fmtEuro(x.betrag, 0)}</td></tr>)}
          {!b.finanzierungsluecke.abs().lt(1) && <tr className="text-bad"><td>{b.finanzierungsluecke.gt(0) ? "Finanzierungslücke" : "Überfinanzierung"}</td><td className="text-right">{fmtEuro(b.finanzierungsluecke.abs(), 0)}</td></tr>}
        </tbody></table>
        {b.anschaffungsnah && <p className="mt-2 text-xs text-warn">Sanierung über {fmtPct(RECHT.anschaffungsnaheHerstellungskosten.grenze, 0)} der Gebäude-AK: wird als anschaffungsnahe Herstellungskosten aktiviert und abgeschrieben (§ 6 Abs. 1 Nr. 1a EStG).</p>}
        {!b.anschaffungsnah && b.sanierung.gt(0) && <p className="mt-2 text-xs text-muted">Sanierung unter 15 %-Grenze: im 1. Jahr als Erhaltungsaufwand angesetzt. Grenze gilt für 3 Jahre ab Kauf.</p>}
      </div>
      {a.kx.abgeleitet.length > 0 && (
        <div className="card text-xs"><h3 className="mb-1 text-sm font-semibold">Automatisch abgeleitet</h3>
          <ul className="list-disc pl-4">{a.kx.abgeleitet.map((x) => <li key={x.key}>{x.key}: {x.key.endsWith("Satz") || x.key === "grenzsteuersatz" ? fmtPct(x.wert) : x.wert} – {x.quelle}</li>)}</ul>
        </div>
      )}
      <div className="card text-xs"><h3 className="mb-1 text-sm font-semibold">Recht am Standort</h3>
        {ort ? (
          <ul className="list-disc pl-4">
            <li>Mietpreisbremse: {ort.mietpreisbremseBis ? `gilt bis ${ort.mietpreisbremseBis}` : "keine bekannt"}</li>
            <li>Kappungsgrenze: {fmtPct(ort.kappungsgrenze, 0)} in 3 Jahren{ort.kappungsgrenzeBis ? ` (bis ${ort.kappungsgrenzeBis})` : ""}</li>
            {ort.milieuschutz && <li>Milieuschutz: {ort.milieuschutz}</li>}
            {ort.sperrfrist577a && <li>Sperrfrist Eigenbedarf nach Umwandlung: {ort.sperrfrist577a}</li>}
            <li className="text-muted">Quelle: {ort.quelle} ({ort.pruefung})</li>
          </ul>
        ) : <p className="text-muted">Für diesen Ort keine hinterlegten Regeln – Mietpreisbremse/Kappungsgrenze beim Land prüfen.</p>}
        <p className="mt-1 text-muted">Nach dem Kauf: {RECHT.energie.nachruestpflichtNachKauf}.</p>
      </div>
    </div>
  );
}
