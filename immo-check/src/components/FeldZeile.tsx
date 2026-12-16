"use client";
import type { FeldTyp, FeldWert } from "@/lib/felder";
import { heuteIso } from "@/lib/mapping";
import { ZahlInput, StatusBadge } from "./ui";

/** Eine Eingabezeile: Wert + Status (belegt/geschätzt/fehlt) + Quelle + Datum. */
export function FeldZeile({ label, typ, einheit, optionen, hilfe, wert, onChange, abgeleitet }: {
  label: string; typ: FeldTyp; einheit?: string; optionen?: string[]; hilfe?: string;
  wert: FeldWert; onChange: (w: FeldWert) => void; abgeleitet?: string;
}) {
  const setValue = (v: string | null) => {
    // Wert eingetragen: aus "fehlt" wird "belegt" (Status bleibt sonst wie gewählt); Wert gelöscht: "fehlt"
    const status = v === null || v === "" ? "fehlt" : wert.status === "fehlt" ? "belegt" : wert.status;
    onChange({ ...wert, value: v === "" ? null : v, status, datum: wert.datum || heuteIso() });
  };
  let input: React.ReactNode;
  switch (typ) {
    case "geld": case "zahl": case "jahr":
      input = <ZahlInput value={wert.value} onChange={setValue} ariaLabel={label} placeholder={abgeleitet ? `auto: ${abgeleitet}` : undefined} />; break;
    case "prozent":
      input = <ZahlInput value={wert.value} onChange={setValue} prozent ariaLabel={label} placeholder={abgeleitet ? `auto: ${abgeleitet}` : undefined} />; break;
    case "janein":
      input = (
        <select className="inp" aria-label={label} value={wert.value ?? ""} onChange={(e) => setValue(e.target.value || null)}>
          <option value="">–</option><option value="true">ja</option><option value="false">nein</option>
        </select>
      ); break;
    case "auswahl":
      input = (
        <select className="inp" aria-label={label} value={wert.value ?? ""} onChange={(e) => setValue(e.target.value || null)}>
          <option value="">–</option>{optionen?.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      ); break;
    case "datum":
      input = <input type="date" className="inp" aria-label={label} value={wert.value ?? ""} onChange={(e) => setValue(e.target.value || null)} />; break;
    case "langtext":
      input = <textarea className="inp min-h-16" aria-label={label} value={wert.value ?? ""} onChange={(e) => setValue(e.target.value)} />; break;
    default:
      input = <input className="inp" aria-label={label} value={wert.value ?? ""} onChange={(e) => setValue(e.target.value)} />;
  }
  return (
    <div className="grid grid-cols-1 gap-1 border-b border-line py-2 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1.4fr)] sm:items-start sm:gap-2">
      <div>
        <div className="flex flex-wrap items-center gap-1 text-sm font-medium">{label}{einheit && <span className="text-xs text-muted">({einheit})</span>} {abgeleitet && (wert.value === null || wert.value === "") ? <span className="rounded border border-good px-1 text-[10px] font-semibold text-good" title="aus config/recht.json abgeleitet">auto {abgeleitet}</span> : <StatusBadge s={wert.status} />}</div>
        {hilfe && <div className="text-[11px] text-muted">{hilfe}</div>}
      </div>
      <div>{input}</div>
      <div className="grid grid-cols-[1fr_auto_auto] gap-1">
        <input className="inp text-xs" placeholder="Quelle (z. B. Exposé S. 3)" aria-label={`Quelle ${label}`} value={wert.quelle} onChange={(e) => onChange({ ...wert, quelle: e.target.value })} />
        <input type="date" className="inp w-[8.5rem] text-xs" aria-label={`Datum ${label}`} value={wert.datum} onChange={(e) => onChange({ ...wert, datum: e.target.value })} />
        <select className="inp w-[6.5rem] text-xs" aria-label={`Status ${label}`} value={wert.status} onChange={(e) => onChange({ ...wert, status: e.target.value as FeldWert["status"] })}>
          <option value="belegt">belegt</option><option value="geschätzt">geschätzt</option><option value="fehlt">fehlt</option>
        </select>
      </div>
    </div>
  );
}
