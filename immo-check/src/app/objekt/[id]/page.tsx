import { notFound } from "next/navigation";
import { getObjekt, getProfil, prisma } from "@/lib/repo";
import { ObjektView } from "@/components/objekt/ObjektView";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [o, p] = await Promise.all([getObjekt(id), getProfil()]);
  if (!o) notFound();
  const [cl, ist] = await Promise.all([
    prisma.checklistItem.findMany({ where: { propertyId: id }, orderBy: [{ typ: "asc" }, { position: "asc" }] }),
    prisma.actual.findMany({ where: { propertyId: id }, orderBy: { monat: "asc" } }),
  ]);
  return (
    <ObjektView key={o.updatedAt} start={o} profil={p.felder} config={p.config}
      checkliste={cl.map(({ id, typ, text, erledigt, notiz }) => ({ id, typ, text, erledigt, notiz }))}
      ist={ist.map((x) => ({ id: x.id, monat: x.monat, miete: String(x.mieteCent / 100), kosten: String(x.kostenCent / 100), notiz: x.notiz }))} />
  );
}
