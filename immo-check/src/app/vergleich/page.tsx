import { getProfil, listObjekte } from "@/lib/repo";
import { Vergleich } from "./Vergleich";

export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ ids?: string }> }) {
  const { ids } = await searchParams;
  const [objekte, p] = await Promise.all([listObjekte(), getProfil()]);
  return (
    <div className="space-y-4">
      <h1 className="h1">Vergleich (bis zu 5 Objekte)</h1>
      <Vergleich objekte={objekte} start={(ids ?? "").split(",").filter(Boolean).slice(0, 5)} profil={p.felder} config={p.config} />
    </div>
  );
}
