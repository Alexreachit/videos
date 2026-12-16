import { Import } from "./Import";

export default function Page() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="h1">Exposé importieren</h1>
        <p className="text-sm text-muted">Text einfügen oder PDF hochladen. Die App liest nur, was wörtlich im Text steht, und zeigt jede Fundstelle. Du bestätigst jeden Wert, bevor gespeichert wird. Portale werden nicht automatisch ausgelesen. Gescannte PDFs ohne Textebene können nicht gelesen werden (keine Texterkennung).</p>
      </div>
      <Import />
    </div>
  );
}
