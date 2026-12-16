"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { BewertungsConfig } from "@/lib/calc/bewertung";
import { analysiere } from "@/lib/analyse";
import { FELDER, GRUPPEN, KAUFSTATUS, leer, type FeldMap, type GruppeKey } from "@/lib/felder";
import type { DarlehenPlain } from "@/lib/mapping";
import { fmtEuro, fmtPct } from "@/lib/format";
import { ErgebnisKopf } from "../ErgebnisKopf";
import { FeldZeile } from "../FeldZeile";
import { DarlehenEditor } from "./DarlehenEditor";
import { PrognoseTab, FinanzierungTab, StressTab, VerhandlungTab, UebersichtExtras } from "./Tabs";
import { ChecklistenTab, NachKaufTab, type ChecklistPlain, type IstPlain } from "./Nachbereitung";
import { objektSpeichern } from "@/app/actions";

const TABS = ["Übersicht", "Daten", "Finanzierung", "Prognose & IRR", "Stresstest", "Verhandlung", "Checklisten", "Nach dem Kauf"] as const;
type Tab = (typeof TABS)[number];

export interface ObjektStart { id?: string; name: string; status: string; notiz: string; isDemo: boolean; felder: FeldMap; darlehen: DarlehenPlain[] }

export function ObjektView({ start, profil, config, checkliste = [], ist = [] }: { start: ObjektStart; profil: FeldMap; config: BewertungsConfig; checkliste?: ChecklistPlain[]; ist?: IstPlain[] }) {
  const router = useRouter();
  const [o, setO] = useState(start);
  const [tab, setTab] = useState<Tab>(start.id ? "Übersicht" : "Daten");
  const [gruppe, setGruppe] = useState<GruppeKey | "G">("C");
  const [geaendert, setGeaendert] = useState(false);
  const [meldung, setMeldung] = useState<{ ok: boolean; text: string } | null>(null);
  const a = useMemo(() => analysiere(o.felder, o.darlehen, profil, config), [o.felder, o.darlehen, profil, config]);
  const upd = (p: Partial<ObjektStart>) => { setO({ ...o, ...p }); setGeaendert(true); };

  const speichern = async () => {
    const r = await objektSpeichern({ id: o.id, name: o.name, status: o.status, notiz: o.notiz, isDemo: o.isDemo, felder: o.felder, darlehen: o.darlehen });
    if (r.ok) {
      setGeaendert(false);
      setMeldung({ ok: true, text: "Gespeichert." });
      if (!o.id && r.id) router.push(`/objekt/${r.id}`); else router.refresh();
    } else setMeldung({ ok: false, text: r.fehler.join(" · ") });
  };

  const abgeleitet = Object.fromEntries(a.kx.abgeleitet.map((x) => [x.key, fmtPct(x.wert)]));
  const fehltInGruppe = (g: string) => FELDER.filter((f) => f.gruppe === g && !abgeleitet[f.key] && f.typ !== "langtext" && (o.felder[f.key]?.status ?? "fehlt") === "fehlt").length;
  const luecke = a.kz.basis.finanzierungsluecke;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <input className="inp h1 w-full min-w-0 border-transparent bg-transparent px-1 sm:w-auto sm:flex-1" aria-label="Objektname" value={o.name} onChange={(e) => upd({ name: e.target.value })} />
        {o.isDemo && <span className="rounded bg-warn px-2 py-0.5 text-xs font-bold text-white dark:text-black">DEMO – Beispielobjekt mit erfundenen Werten</span>}
        <select className="inp w-auto" aria-label="Kaufstatus" value={o.status} onChange={(e) => upd({ status: e.target.value })}>{KAUFSTATUS.map((s) => <option key={s}>{s}</option>)}</select>
        {o.id && <Link className="btn no-print" href={`/objekt/${o.id}/bankreport`}>PDF-Bankreport</Link>}
      </div>

      <div className="no-print sticky top-[45px] z-10 -mx-3 flex gap-1 overflow-x-auto border-b border-line bg-bg px-3 py-1">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`whitespace-nowrap rounded-md px-2.5 py-1 text-sm ${tab === t ? "bg-accent font-semibold text-white dark:text-black" : "text-muted hover:text-fg"}`}>{t}</button>
        ))}
        <div className="ml-auto flex items-center gap-2 pl-2">
          {meldung && <span className={`max-w-xs truncate text-xs ${meldung.ok ? "text-good" : "text-bad"}`} title={meldung.text}>{meldung.text}</span>}
          <button className="btn-primary whitespace-nowrap py-1" onClick={speichern} disabled={!geaendert && !!o.id}>{geaendert || !o.id ? "Speichern" : "Gespeichert"}</button>
        </div>
      </div>

      {tab === "Übersicht" && (<><ErgebnisKopf a={a} /><UebersichtExtras a={a} felder={o.felder} />
        <label className="block"><span className="lbl">Notizen</span><textarea className="inp min-h-20" value={o.notiz} onChange={(e) => upd({ notiz: e.target.value })} /></label></>)}

      {tab === "Daten" && (
        <div className="grid gap-3 lg:grid-cols-[180px_1fr]">
          <div className="flex gap-1 overflow-x-auto lg:flex-col">
            {(Object.keys(GRUPPEN) as GruppeKey[]).flatMap((g) => (g === "H" ? ["G" as const, g] : [g])).map((g) => (
              <button key={g} onClick={() => setGruppe(g)} className={`whitespace-nowrap rounded-md px-2 py-1 text-left text-sm ${gruppe === g ? "bg-card font-semibold ring-1 ring-accent" : "text-muted hover:text-fg"}`}>
                {g === "G" ? "G) Finanzierung" : GRUPPEN[g]}{g !== "G" && fehltInGruppe(g) > 0 && <span className="ml-1 text-[10px] text-bad">{fehltInGruppe(g)} fehlen</span>}
              </button>
            ))}
          </div>
          <div className="card">
            {gruppe === "G" ? (
              <>
                <p className="mb-2 text-sm">Gesamtkosten {fmtEuro(a.kz.basis.gesamtkosten, 0)} − Eigenkapital {fmtEuro(a.kz.basis.eigenkapital, 0)} = Finanzierungsbedarf <b>{fmtEuro(a.kz.basis.finanzierungsbedarf, 0)}</b>. Eigenkapital pflegst du unter „Prognose-Annahmen“.</p>
                <DarlehenEditor darlehen={o.darlehen} onChange={(dl) => upd({ darlehen: dl })} aufgeloest={a.kz.basis.darlehen}
                  luecke={luecke.abs().lt(1) ? "" : luecke.gt(0) ? `Finanzierungslücke ${fmtEuro(luecke, 0)}` : `Überfinanzierung ${fmtEuro(luecke.abs(), 0)}`} />
              </>
            ) : (
              FELDER.filter((f) => f.gruppe === gruppe).map((f) => (
                <FeldZeile key={f.key} label={f.label} typ={f.typ} einheit={f.einheit} optionen={f.optionen} hilfe={f.hilfe} abgeleitet={abgeleitet[f.key]}
                  wert={o.felder[f.key] ?? leer()} onChange={(w) => upd({ felder: { ...o.felder, [f.key]: w } })} />
              ))
            )}
          </div>
        </div>
      )}
      {tab === "Finanzierung" && <FinanzierungTab a={a} />}
      {tab === "Prognose & IRR" && <PrognoseTab a={a} />}
      {tab === "Stresstest" && <StressTab a={a} />}
      {tab === "Verhandlung" && <VerhandlungTab a={a} />}
      {tab === "Checklisten" && <ChecklistenTab id={o.id} items={checkliste} />}
      {tab === "Nach dem Kauf" && <NachKaufTab id={o.id} a={a} ist={ist} />}
    </div>
  );
}
