import { notFound } from "next/navigation";
import { getObjekt, getProfil } from "@/lib/repo";
import { Bankreport } from "./Bankreport";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [o, p] = await Promise.all([getObjekt(id), getProfil()]);
  if (!o) notFound();
  return <Bankreport o={o} profil={p.felder} config={p.config} />;
}
