/**
 * Next.js instrumentation hook — runs once when the server boots (per
 * instance / lambda cold start), before requests are handled.
 *
 * In database mode (DATABASE_URL set) this creates the schema, seeds an empty
 * database from the bundled files, and mirrors the store into process memory
 * so the rest of the app can keep reading synchronously.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { initDb } = await import("./lib/db");
  await initDb();
}
