/** Einmaliger Abruf der Suchauftrags-Mails: `npm run inserate` (z. B. per Aufgabenplanung/cron, auch wenn die App nicht läuft). */
import { PrismaClient } from "@prisma/client";
import { postfachAbrufen } from "../src/lib/inserate/abruf";

const prisma = new PrismaClient();
postfachAbrufen(prisma)
  .then((r) => { console.log(`${r.mails} Mails, ${r.gefunden} Inserate, ${r.neu} neu${r.fehler ? `\nFehler: ${r.fehler}` : ""}`); if (r.fehler) process.exitCode = 1; })
  .finally(() => prisma.$disconnect());
