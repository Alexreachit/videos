"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import Decimal from "decimal.js";
import type { ObjektPlain } from "@/lib/repo";
import type { BewertungsConfig } from "@/lib/calc/bewertung";
import type { FeldMap } from "@/lib/felder";
import { analysiere, type Analyse } from "@/lib/analyse";
import { stresstest, SZENARIEN } from "@/lib/calc/stress";
import { verkauf } from "@/lib/calc/prognose";
import { fmtEuro, fmtPct, fmtNum } from "@/lib/format";
import { AmpelBadge } from "@/components/ui";

type Zeile = { label: string; wert: (a: Analyse) => Decimal | null; fmt: (x: Decimal | null) => string; besser: "hoch" | "niedrig" | null };

const ZEILEN: Zeile[] = [
  { label: "Kaufpreis", wert: (a) => a.kz.basis.kaufpreis, fmt: (x) => fmtEuro(x, 0), besser: null },
  { label: "Gesamtkosten", wert: (a) => a.kz.basis.gesamtkosten, fmt: (x) => fmtEuro(x, 0), besser: null },
  { label: "Preis/m²", wert: (a) => a.kz.k.preisProQm.wert, fmt: (x) => fmtEuro(x, 0), besser: "niedrig" },
  { label: "Kaltmiete/m²", wert: (a) => a.kz.k.mieteProQm.wert, fmt: (x) => fmtEuro(x), besser: "hoch" },
  { label: "Bruttomietrendite", wert: (a) => a.kz.k.bruttomietrendite.wert, fmt: (x) => fmtPct(x), besser: "hoch" },
  { label: "Kaufpreisfaktor", wert: (a) => a.kz.k.kaufpreisfaktor.wert, fmt: (x) => fmtNum(x), besser: "niedrig" },
  { label: "Nettomietrendite", wert: (a) => a.kz.k.nettomietrendite.wert, fmt: (x) => fmtPct(x), besser: "hoch" },
  { label: "Cashflow v. St./Monat", wert: (a) => a.kz.k.cashflowVorSteuernMonat.wert, fmt: (x) => fmtEuro(x), besser: "hoch" },
  { label: "Cashflow n. St./Monat", wert: (a) => a.kz.k.cashflowNachSteuernMonat.wert, fmt: (x) => fmtEuro(x), besser: "hoch" },
  { label: "DSCR", wert: (a) => a.kz.k.dscr.wert, fmt: (x) => fmtNum(x), besser: "hoch" },
  { label: "Beleihungsauslauf", wert: (a) => a.kz.k.beleihungsauslauf.wert, fmt: (x) => fmtPct(x, 0), besser: "niedrig" },
  { label: "Eigenkapital", wert: (a) => a.kz.basis.eigenkapital, fmt: (x) => fmtEuro(x, 0), besser: null },
  { label: "Zielpreis (deine Ziele)", wert: (a) => a.bew.zielpreis, fmt: (x) => (x ? fmtEuro(x, 0) : "–"), besser: null },
  { label: "Zielpreis ggü. Kaufpreis", wert: (a) => (a.bew.zielpreis ? a.bew.zielpreis.div(a.kz.basis.kaufpreis).minus(1) : null), fmt: (x) => fmtPct(x, 1), besser: "hoch" },
  { label: "CF/Monat pessimistisch", wert: (a) => stresstest(a.kx.input, SZENARIEN[2].p, a.kx.reserve).cashflowMonat, fmt: (x) => fmtEuro(x), besser: "hoch" },
  { label: "Vermögenszuwachs 10 J.", wert: (a) => verkauf(a.kx.input, 10).vermoegenszuwachs, fmt: (x) => fmtEuro(x, 0), besser: "hoch" },
  { label: "IRR 10 J.", wert: (a) => verkauf(a.kx.input, 10).irr, fmt: (x) => (x ? fmtPct(x) : "n/a"), besser: "hoch" },
];

export function Vergleich({ objekte, start, profil, config }: { objekte: ObjektPlain[]; start: string[]; profil: FeldMap; config: BewertungsConfig }) {
  const [ids, setIds] = useState<string[]>(start.length ? start : objekte.slice(0, 3).map((o) => o.id));
  const gewaehlt = ids.map((id) => objekte.find((o) => o.id === id)).filter((o): o is ObjektPlain => !!o);
  const analysen = useMemo(() => gewaehlt.map((o) => analysiere(o.felder, o.darlehen, profil, config)), [gewaehlt, profil, config]);
  return (
    <div className="space-y-3">
      <div className="card flex flex-wrap gap-2 p-3 text-sm">
        {objekte.map((o) => (
          <label key={o.id} className="flex items-center gap-1">
            <input type="checkbox" checked={ids.includes(o.id)} disabled={!ids.includes(o.id) && ids.length >= 5}
              onChange={(e) => setIds(e.target.checked ? [...ids, o.id] : ids.filter((x) => x !== o.id))} />{o.name}
          </label>
        ))}
      </div>
      {gewaehlt.length < 2 ? <p className="card text-sm text-muted">Bitte mindestens 2 Objekte wählen.</p> : (
        <div className="card overflow-x-auto p-0">
          <table className="tbl">
            <thead><tr><th className="sticky left-0 bg-card">Kennzahl</th>{gewaehlt.map((o) => <th key={o.id} className="min-w-40"><Link href={`/objekt/${o.id}`} className="hover:underline">{o.name}</Link></th>)}</tr></thead>
            <tbody>
              <tr><td className="sticky left-0 bg-card">Ampel / Score</td>{analysen.map((a, i) => <td key={i}><AmpelBadge a={a.bew.ampel} klein /> <span className="text-xs">({a.bew.score})</span></td>)}</tr>
              <tr><td className="sticky left-0 bg-card">Kaufstatus</td>{gewaehlt.map((o) => <td key={o.id}>{o.status}</td>)}</tr>
              {ZEILEN.map((z) => {
                const werte = analysen.map((a) => z.wert(a));
                const gueltig = werte.filter((x): x is Decimal => x !== null);
                const best = z.besser && gueltig.length ? gueltig.reduce((m, x) => (z.besser === "hoch" ? (x.gt(m) ? x : m) : (x.lt(m) ? x : m))) : null;
                return (
                  <tr key={z.label}>
                    <td className="sticky left-0 bg-card">{z.label}</td>
                    {werte.map((w, i) => <td key={i} className={best && w && w.eq(best) ? "font-bold text-good" : ""}>{z.fmt(w)}{best && w && w.eq(best) ? " ★" : ""}</td>)}
                  </tr>
                );
              })}
              <tr><td className="sticky left-0 bg-card align-top">K.-o. / Hinweise</td>{analysen.map((a, i) => <td key={i} className="align-top text-xs">{[...a.bew.ko, ...a.bew.begruendung].slice(0, 4).map((x) => <div key={x}>• {x}</div>)}</td>)}</tr>
            </tbody>
          </table>
          <p className="p-3 text-xs text-muted">★ = bester Wert der Zeile. Werte beziehen sich auf Jahr 1 (Vergleich) bzw. die Prognose-Annahmen je Objekt.</p>
        </div>
      )}
    </div>
  );
}
