import { getProfil } from "@/lib/repo";
import { RECHT } from "@/lib/mapping";
import { fmtPct } from "@/lib/format";
import { ProfilForm } from "./ProfilForm";

export const dynamic = "force-dynamic";

export default async function Page() {
  const p = await getProfil();
  const r = RECHT;
  const orte = r.mietrecht.orte as Record<string, Record<string, string | null>>;
  return (
    <div className="space-y-4">
      <h1 className="h1">Profil & Einstellungen</h1>
      <ProfilForm felder={p.felder} config={p.config} />
      <section id="recht" className="card space-y-3 text-sm">
        <h2 className="h2">Rechtsstand (config/recht.json, Stand {r.stand})</h2>
        <p className="text-xs text-muted">{r._hinweis}</p>
        <div className="overflow-x-auto">
          <table className="tbl"><thead><tr><th>Bundesland</th><th>Grunderwerbsteuer</th><th>seit</th><th>Prüfung</th></tr></thead><tbody>
            {Object.entries(r.grunderwerbsteuer.laender).map(([k, v]) => (
              <tr key={k} className={["SN", "ST", "TH"].includes(k) ? "font-semibold" : ""}><td>{v.name}</td><td>{fmtPct(v.satz, 1)}</td><td>{v.seit}</td><td>{v.pruefung}</td></tr>
            ))}
          </tbody></table>
        </div>
        <h3 className="font-semibold">Orte deiner Suchregion</h3>
        <div className="overflow-x-auto">
          <table className="tbl"><thead><tr><th>Ort</th><th>Mietpreisbremse bis</th><th>Kappungsgrenze</th><th>Sperrfrist § 577a</th><th>Quelle / Prüfung</th></tr></thead><tbody>
            {Object.entries(orte).map(([k, v]) => (
              <tr key={k}><td>{k}</td><td>{v.mietpreisbremseBis ?? "keine"}</td><td>{fmtPct(v.kappungsgrenze, 0)}{v.kappungsgrenzeBis ? ` (bis ${v.kappungsgrenzeBis})` : ""}</td><td>{v.sperrfrist577a ?? "3 Jahre (Bund)"}</td><td className="text-xs">{v.quelle} · {v.pruefung}</td></tr>
            ))}
          </tbody></table>
        </div>
        <ul className="list-disc space-y-1 pl-5">
          <li>AfA linear: {r.afa.linear.map((a) => `${fmtPct(a.satz, 1)} (${a.norm})`).join(" · ")}</li>
          <li>Anschaffungsnahe Herstellungskosten: {fmtPct(r.anschaffungsnaheHerstellungskosten.grenze, 0)} der Gebäude-AK in {r.anschaffungsnaheHerstellungskosten.jahre} Jahren ({r.anschaffungsnaheHerstellungskosten.norm}) – {r.anschaffungsnaheHerstellungskosten.folge}</li>
          <li>Private Veräußerung: {r.privatesVeraeusserungsgeschaeft.frist_jahre} Jahre ({r.privatesVeraeusserungsgeschaeft.norm}); gewerblicher Grundstückshandel: mehr als {r.gewerblicherGrundstueckshandel.objekte} Objekte in {r.gewerblicherGrundstueckshandel.zeitraum_jahre} Jahren ({r.gewerblicherGrundstueckshandel.quelle})</li>
          <li>Verbilligte Vermietung: {r.verbilligteVermietung.hinweis} ({r.verbilligteVermietung.norm})</li>
          <li>Erhaltungsrücklage: {r.erhaltungsruecklage.hinweis}</li>
          <li>Mietpreisbremse: max. {fmtPct(r.mietrecht.mietpreisbremse.satz, 0)} über Vergleichsmiete ({r.mietrecht.mietpreisbremse.norm}), Bundesrahmen bis {r.mietrecht.mietpreisbremse.bundesfrist}; Kappungsgrenze allgemein {fmtPct(r.mietrecht.kappungsgrenzeStandard.satz, 0)} in 3 Jahren; Eigenbedarf nach Umwandlung: {r.mietrecht.eigenbedarfSperrfristUmwandlung.jahre} Jahre Sperrfrist (Länder bis {r.mietrecht.eigenbedarfSperrfristUmwandlung.maxLandesrecht})</li>
          <li>Energie: {r.energie.gesetz}. Nach Kauf: {r.energie.nachruestpflichtNachKauf}. 30-Jahre-Kesseltausch: {r.energie.kesselAustausch30Jahre}. {r.energie.risiko}.</li>
        </ul>
      </section>
    </div>
  );
}
