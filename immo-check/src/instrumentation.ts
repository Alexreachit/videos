/** Startet beim Serverstart den automatischen Inserate-Abruf (Details: instrumentation-node.ts). */
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    await import("./instrumentation-node");
  }
}
