import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";
import { ThemeToggle } from "@/components/ThemeToggle";

export const metadata: Metadata = {
  title: "Immo-Check – Kaufobjekte bewerten",
  description: "Lokale App zur Bewertung von Immobilien-Kaufobjekten",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

const NAV = [
  ["/", "Dashboard"],
  ["/inserate", "Inserate"],
  ["/schnellcheck", "Schnellcheck"],
  ["/vergleich", "Vergleich"],
  ["/import", "Import"],
  ["/profil", "Profil"],
  ["/daten", "Daten"],
] as const;

const themeScript = `try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen antialiased">
        <header className="no-print sticky top-0 z-20 border-b border-line bg-card/95 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center gap-3 px-3 py-2">
            <Link href="/" className="shrink-0 font-bold">Immo-Check</Link>
            <nav className="flex flex-1 gap-1 overflow-x-auto text-sm">
              {NAV.map(([href, label]) => (
                <Link key={href} href={href} className="whitespace-nowrap rounded-md px-2 py-1 text-muted hover:bg-bg hover:text-fg">{label}</Link>
              ))}
            </nav>
            <ThemeToggle />
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-3 py-4">{children}</main>
        <footer className="mx-auto max-w-6xl px-3 pb-6 text-xs text-muted">
          Hinweis: Diese App ersetzt keine Steuer-, Rechts- oder Finanzberatung. Rechtsstand und Quellen: <Link className="underline" href="/profil#recht">Profil → Rechtsstand</Link>.
        </footer>
      </body>
    </html>
  );
}
