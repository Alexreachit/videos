import { getProfil } from "@/lib/repo";
import { Schnellcheck } from "./Schnellcheck";

export const dynamic = "force-dynamic";

export default async function Page() {
  const p = await getProfil();
  return (
    <div className="space-y-4">
      <div>
        <h1 className="h1">Schnellcheck</h1>
        <p className="text-sm text-muted">6 Eingaben – alles Weitere kommt aus deinem Profil und ist als Annahme markiert. Ein Schnellcheck zeigt nie Grün, weil Pflichtdaten fehlen.</p>
      </div>
      <Schnellcheck profil={p.felder} config={p.config} />
    </div>
  );
}
