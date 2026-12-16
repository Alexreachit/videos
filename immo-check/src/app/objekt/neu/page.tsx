import { getProfil, neuesObjektVorlage } from "@/lib/repo";
import { ObjektView } from "@/components/objekt/ObjektView";

export const dynamic = "force-dynamic";

export default async function Page() {
  const [v, p] = await Promise.all([neuesObjektVorlage(), getProfil()]);
  return <ObjektView start={{ name: "Neues Objekt", status: "gefunden", notiz: "", isDemo: false, felder: v.felder, darlehen: v.darlehen }} profil={p.felder} config={p.config} />;
}
