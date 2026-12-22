import Link from "next/link";
import { getProfil, listObjekte, prisma } from "@/lib/repo";
import { Dashboard } from "./Dashboard";

export const dynamic = "force-dynamic";

export default async function Page() {
  const [objekte, profil, neueInserate] = await Promise.all([listObjekte(), getProfil(), prisma.inserat.count({ where: { status: "neu" } })]);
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
      {neueInserate > 0 && (
        <Link href="/inserate" className="card flex items-center justify-between gap-2 border-accent text-sm hover:bg-bg">
          <span><b>{neueInserate} {neueInserate === 1 ? "neues Inserat" : "neue Inserate"}</b> aus deinen Suchaufträgen – mit Vorab-Bewertung</span>
          <span className="font-semibold text-accent">Ansehen →</span>
        </Link>
      )}
      <Dashboard objekte={objekte} profil={profil.felder} config={profil.config} />
    </div>
  );
}
