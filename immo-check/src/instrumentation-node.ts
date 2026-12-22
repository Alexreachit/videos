/** Node-Teil des Serverstarts: automatischer Abruf der Suchauftrags-Mails (nur wenn ein Postfach in .env eingerichtet ist). */
import { PrismaClient } from "@prisma/client";
import { imapConfig, postfachAbrufen, abrufIntervallMinuten } from "./lib/inserate/abruf";

const g = globalThis as unknown as { __inserateTimer?: ReturnType<typeof setInterval> };

if (!g.__inserateTimer && imapConfig()) {
  const prisma = new PrismaClient();
  const lauf = async () => {
    const r = await postfachAbrufen(prisma);
    console.log(`[Inserate] ${new Date().toLocaleString("de-DE")}: ${r.mails} Mails, ${r.gefunden} Inserate, ${r.neu} neu${r.fehler ? ` – Fehler: ${r.fehler}` : ""}`);
  };
  const min = abrufIntervallMinuten();
  g.__inserateTimer = setInterval(() => void lauf(), min * 60_000);
  setTimeout(() => void lauf(), 10_000);
  console.log(`[Inserate] Automatischer Abruf aktiv: alle ${min} Minuten.`);
}
