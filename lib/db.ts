import fs from "fs";
import path from "path";
import type { Pool } from "pg";

/**
 * Database storage mode.
 *
 * When DATABASE_URL is set (any Postgres — the one your host offers, or any
 * external one), all content, leads and uploaded media live in two tables
 * instead of the filesystem. This makes the admin fully writable on hosts
 * whose disks are read-only, with zero code changes anywhere else:
 *
 *  - site_kv     mirrors the JSON files 1:1 (key = "content/settings",
 *                "content/fr/services", "data/leads", …; value = raw JSON)
 *  - site_media  holds uploaded files as bytes (name = "logo.png",
 *                "products/x.jpg", …)
 *
 * Reads stay SYNCHRONOUS for the rest of the app: the whole kv store (small)
 * plus media metadata are mirrored in process memory, loaded at boot via
 * instrumentation.ts and refreshed lazily when the DB watermark changes.
 * Writes update memory immediately and await the DB upsert.
 *
 * On first boot against an empty database, the bundled files (content/*.json,
 * data/leads.json, public/uploads/**) seed the tables automatically.
 */

export const DB_MODE = !!process.env.DATABASE_URL;

let pool: Pool | null = null;

/* ------------------------------- in-memory mirror ------------------------- */

const kv = new Map<string, string>(); // key -> raw JSON text
const mediaMeta = new Map<string, { size: number; modified: string }>();
let storeLoaded = false;
let lastWatermark = "";
let lastFreshCheck = 0;

// Small LRU for media bytes so the hero video / logo aren't re-fetched from
// the DB on every request. Capped by total size.
const mediaCache = new Map<string, Buffer>();
let mediaCacheBytes = 0;
const MEDIA_CACHE_MAX = 40 * 1024 * 1024;

function cachePut(name: string, buf: Buffer) {
  const prev = mediaCache.get(name);
  if (prev) mediaCacheBytes -= prev.length;
  mediaCache.delete(name);
  mediaCache.set(name, buf);
  mediaCacheBytes += buf.length;
  while (mediaCacheBytes > MEDIA_CACHE_MAX && mediaCache.size > 0) {
    const oldest = mediaCache.keys().next().value as string;
    mediaCacheBytes -= mediaCache.get(oldest)!.length;
    mediaCache.delete(oldest);
  }
}

export function isStoreLoaded(): boolean {
  return storeLoaded;
}

/* ---------------------------------- pool ---------------------------------- */

/** Test seam: inject a Pool-compatible client (used by the storage test). */
export function __setPool(p: any): void {
  pool = p;
}

async function getPool(): Promise<Pool> {
  if (!pool) {
    const { Pool: PgPool } = await import("pg");
    pool = new PgPool({
      connectionString: process.env.DATABASE_URL,
      max: 3,
      // Most managed Postgres offerings require TLS; allow their self-signed chains.
      ssl: process.env.DATABASE_SSL === "false" ? undefined : { rejectUnauthorized: false },
    });
  }
  return pool;
}

/* --------------------------------- schema --------------------------------- */

async function ensureSchema(): Promise<void> {
  const p = await getPool();
  await p.query(`
    CREATE TABLE IF NOT EXISTS site_kv (
      key        TEXT PRIMARY KEY,
      value      TEXT NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);
  await p.query(`
    CREATE TABLE IF NOT EXISTS site_media (
      name     TEXT PRIMARY KEY,
      data     TEXT NOT NULL,   -- base64; portable across all Postgres drivers
      size     INTEGER NOT NULL DEFAULT 0,
      modified TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);
}

/* --------------------------------- seeding -------------------------------- */

function* walkFiles(dir: string, base = ""): Generator<{ rel: string; abs: string }> {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, entry.name);
    const rel = base ? `${base}/${entry.name}` : entry.name;
    if (entry.isDirectory()) yield* walkFiles(abs, rel);
    else if (entry.isFile()) yield { rel, abs };
  }
}

async function seedIfEmpty(): Promise<void> {
  const p = await getPool();
  const root = process.cwd();

  const kvCount = await p.query("SELECT COUNT(*) AS n FROM site_kv");
  if (Number(kvCount.rows[0].n) === 0) {
    for (const { rel, abs } of walkFiles(path.join(root, "content"), "content")) {
      if (!rel.endsWith(".json")) continue;
      const key = rel.replace(/\.json$/, "");
      await p.query("INSERT INTO site_kv (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING", [
        key,
        fs.readFileSync(abs, "utf-8"),
      ]);
    }
    const leadsFile = path.join(root, "data", "leads.json");
    if (fs.existsSync(leadsFile)) {
      await p.query("INSERT INTO site_kv (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING", [
        "data/leads",
        fs.readFileSync(leadsFile, "utf-8"),
      ]);
    }
    console.log("[db] seeded site_kv from bundled content");
  }

  const mediaCount = await p.query("SELECT COUNT(*) AS n FROM site_media");
  if (Number(mediaCount.rows[0].n) === 0) {
    // Don't push very large source files (e.g. an uncompressed original video)
    // into the database — they're rarely the ones the site actually serves.
    const maxSeed = Number(process.env.DB_MAX_SEED_BYTES || 25 * 1024 * 1024);
    let seeded = 0;
    const skipped: string[] = [];
    for (const { rel, abs } of walkFiles(path.join(root, "public", "uploads"), "")) {
      if (rel === ".gitkeep") continue;
      const size = fs.statSync(abs).size;
      if (size > maxSeed) {
        skipped.push(`${rel} (${(size / 1048576).toFixed(1)}MB)`);
        continue;
      }
      const buf = fs.readFileSync(abs);
      await p.query("INSERT INTO site_media (name, data, size) VALUES ($1, $2, $3) ON CONFLICT (name) DO NOTHING", [rel, buf.toString("base64"), buf.length]);
      seeded++;
    }
    console.log(`[db] seeded site_media: ${seeded} files`);
    if (skipped.length) console.warn(`[db] skipped oversized media (upload via admin if needed): ${skipped.join(", ")}`);
  }
}

/* ------------------------------- load & refresh ---------------------------- */

async function fetchWatermark(): Promise<string> {
  const p = await getPool();
  // Two simple MAX queries combined in JS — portable across Postgres flavours.
  const a = await p.query("SELECT MAX(updated_at) AS m FROM site_kv");
  const b = await p.query("SELECT MAX(modified) AS m FROM site_media");
  const toTime = (v: any) => (v ? new Date(v).getTime() : 0);
  return `${toTime(a.rows[0]?.m)}:${toTime(b.rows[0]?.m)}`;
}

async function loadIntoMemory(): Promise<void> {
  const p = await getPool();
  const kvRows = await p.query("SELECT key, value FROM site_kv");
  kv.clear();
  for (const row of kvRows.rows) kv.set(row.key, row.value);

  const mediaRows = await p.query("SELECT name, size, modified FROM site_media");
  mediaMeta.clear();
  for (const row of mediaRows.rows)
    mediaMeta.set(row.name, { size: Number(row.size) || 0, modified: new Date(row.modified).toISOString() });

  mediaCache.clear();
  mediaCacheBytes = 0;
  lastWatermark = await fetchWatermark();
  storeLoaded = true;
}

/** Boot-time init: schema → seed → mirror into memory. Called from instrumentation.ts. */
export async function initDb(): Promise<void> {
  if (!DB_MODE) return;
  try {
    await ensureSchema();
    await seedIfEmpty();
    await loadIntoMemory();
    console.log(`[db] store loaded: ${kv.size} kv entries, ${mediaMeta.size} media files`);
  } catch (err) {
    console.error("[db] init failed — falling back to bundled files (read-only):", err);
  }
}

/**
 * Cheap freshness check (throttled per instance): if another instance wrote to
 * the DB, reload the mirror so this instance serves the latest content.
 * Awaited once per request from the root layout.
 */
export async function ensureFresh(): Promise<void> {
  if (!DB_MODE) return;
  if (!storeLoaded) {
    await initDb();
    return;
  }
  const now = Date.now();
  if (now - lastFreshCheck < 3000) return;
  lastFreshCheck = now;
  try {
    const w = await fetchWatermark();
    if (w !== lastWatermark) await loadIntoMemory();
  } catch (err) {
    console.error("[db] freshness check failed:", err);
  }
}

/* ------------------------------- kv operations ----------------------------- */

export function kvGet(key: string): string | undefined {
  return kv.get(key);
}

export async function kvSet(key: string, value: string): Promise<void> {
  kv.set(key, value); // memory first — the instance serves the new value immediately
  const p = await getPool();
  await p.query(
    `INSERT INTO site_kv (key, value, updated_at) VALUES ($1, $2, now())
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`,
    [key, value],
  );
  lastWatermark = await fetchWatermark();
}

/* ------------------------------ media operations --------------------------- */

export function mediaList(): { name: string; url: string; size: number; modified: string }[] {
  return [...mediaMeta.entries()]
    .filter(([name]) => !name.includes("/")) // top-level files only, matching the FS behaviour
    .map(([name, m]) => ({ name, url: `/uploads/${name}`, size: m.size, modified: m.modified }))
    .sort((a, b) => b.modified.localeCompare(a.modified));
}

export function mediaExists(name: string): boolean {
  return mediaMeta.has(name);
}

export async function mediaGet(name: string): Promise<Buffer | null> {
  const cached = mediaCache.get(name);
  if (cached) return cached;
  if (!mediaMeta.has(name)) return null;
  const p = await getPool();
  const r = await p.query("SELECT data FROM site_media WHERE name = $1", [name]);
  if (!r.rows[0]) return null;
  const buf = Buffer.from(r.rows[0].data as string, "base64");
  cachePut(name, buf);
  return buf;
}

export async function mediaPut(name: string, data: Buffer): Promise<void> {
  const p = await getPool();
  await p.query(
    `INSERT INTO site_media (name, data, size, modified) VALUES ($1, $2, $3, now())
     ON CONFLICT (name) DO UPDATE SET data = EXCLUDED.data, size = EXCLUDED.size, modified = now()`,
    [name, data.toString("base64"), data.length],
  );
  mediaMeta.set(name, { size: data.length, modified: new Date().toISOString() });
  cachePut(name, data);
  lastWatermark = await fetchWatermark();
}

export async function mediaDelete(name: string): Promise<boolean> {
  if (!mediaMeta.has(name)) return false;
  const p = await getPool();
  await p.query("DELETE FROM site_media WHERE name = $1", [name]);
  mediaMeta.delete(name);
  const cached = mediaCache.get(name);
  if (cached) {
    mediaCacheBytes -= cached.length;
    mediaCache.delete(name);
  }
  lastWatermark = await fetchWatermark();
  return true;
}
