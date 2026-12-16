import Link from "next/link";
import { getProfil, listObjekte } from "@/lib/repo";
import { Dashboard } from "./Dashboard";

export const dynamic = "force-dynamic";

export default async function Page() {
  const [objekte, profil] = await Promise.all([listObjekte(), getProfil()]);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="h1">Objekte</h1>
        <div className="flex gap-2">
          <Link href="/schnellcheck" className="btn">Schnellcheck</Link>
          <Link href="/import" className="btn">Exposé importieren</Link>
          <Link href="/objekt/neu" className="btn-primary">+ Neues Objekt</Link>
        </div>
      </div>
      <Dashboard objekte={objekte} profil={profil.felder} config={profil.config} />
    </div>
  );
}
