/**
 * Exercises the database storage path (lib/db.ts) against an in-memory
 * Postgres, so we can prove schema creation, seeding, reads and writes work
 * without needing a real server.
 *
 *   npx tsx scripts/test-db-storage.ts
 */
import fs from "fs";
import os from "os";
import path from "path";
import { newDb } from "pg-mem";

process.env.DATABASE_URL = "postgres://test/test"; // flips DB_MODE on

/**
 * Seed from a temp copy of the project's real content + a small media set.
 * (pg-mem blows its call stack on multi-MB string params — a limitation of the
 * emulator, not of Postgres — so we keep the fixture media small.)
 */
function buildFixture(): string {
  const src = process.cwd();
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "wad-dbtest-"));
  fs.cpSync(path.join(src, "content"), path.join(dir, "content"), { recursive: true });
  fs.mkdirSync(path.join(dir, "data"), { recursive: true });
  fs.copyFileSync(path.join(src, "data", "leads.json"), path.join(dir, "data", "leads.json"));

  const up = path.join(dir, "public", "uploads");
  fs.mkdirSync(path.join(up, "products"), { recursive: true });
  // a couple of real (small) images from the project + one nested path
  const realSmall = fs
    .readdirSync(path.join(src, "public", "uploads", "products"))
    .filter((f) => f.endsWith(".jpg"))
    .slice(0, 2);
  for (const f of realSmall) {
    fs.copyFileSync(path.join(src, "public", "uploads", "products", f), path.join(up, "products", f));
  }
  fs.writeFileSync(path.join(up, "logo.png"), Buffer.from("fake-png-bytes"));
  return dir;
}

const results: string[] = [];
let failed = 0;
function check(label: string, cond: boolean, detail = "") {
  results.push(`${cond ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
  if (!cond) failed++;
}

async function main() {
  const projectRoot = process.cwd();
  const fixture = buildFixture();
  process.chdir(fixture); // seeding reads from process.cwd()

  const mem = newDb();
  const pg = mem.adapters.createPg();
  const pool = new pg.Pool();

  // Wrap query so a failure reports the exact SQL that broke.
  const rawQuery = pool.query.bind(pool);
  pool.query = async (sql: any, params?: any) => {
    try {
      return await rawQuery(sql, params);
    } catch (e: any) {
      console.error("\n>>> FAILING SQL:", String(sql).trim().slice(0, 200));
      console.error(">>> params:", (params || []).map((v: any) => (typeof v === "string" ? `${v.slice(0, 20)}…(${v.length})` : v)));
      console.error(">>> error:", String(e.message).split("\n")[0]);
      throw e;
    }
  };

  const db = await import("../lib/db");
  db.__setPool(pool);

  // 1) schema + seed from bundled files + load into memory
  await db.initDb();
  check("store loaded after initDb", db.isStoreLoaded());

  // 2) seeded content is readable synchronously
  const settingsRaw = db.kvGet("content/settings");
  check("seeded content/settings present", !!settingsRaw);
  const settings = JSON.parse(settingsRaw || "{}");
  check("settings has brand.companyName", !!settings?.brand?.companyName, settings?.brand?.companyName);

  // locale override seeded too
  check("seeded content/fr/services present", !!db.kvGet("content/fr/services"));
  check("seeded data/leads present", !!db.kvGet("data/leads"));

  // 3) write a change and read it back (the admin save path)
  settings.brand.tagline = "DB MODE SAVE OK";
  await db.kvSet("content/settings", JSON.stringify(settings, null, 2));
  const after = JSON.parse(db.kvGet("content/settings") || "{}");
  check("kvSet persisted + visible in memory", after.brand.tagline === "DB MODE SAVE OK", after.brand.tagline);

  const rows = await pool.query("SELECT value FROM site_kv WHERE key = 'content/settings'");
  check("kvSet actually hit the database", JSON.parse(rows.rows[0].value).brand.tagline === "DB MODE SAVE OK");

  // 4) media: seeded from public/uploads, then upload + read + delete
  const listed = db.mediaList();
  check("media seeded from bundled uploads", listed.length > 0, `${listed.length} files`);

  const bytes = Buffer.from("hello-logo-bytes");
  await db.mediaPut("unit-test-logo.png", bytes);
  check("mediaExists after put", db.mediaExists("unit-test-logo.png"));
  const got = await db.mediaGet("unit-test-logo.png");
  check("mediaGet returns identical bytes", !!got && got.equals(bytes));
  check("mediaList includes the upload", db.mediaList().some((m) => m.name === "unit-test-logo.png"));

  const deleted = await db.mediaDelete("unit-test-logo.png");
  check("mediaDelete removes it", deleted && !db.mediaExists("unit-test-logo.png"));

  // 5) nested media path (products/*) still retrievable
  const nested = listed.find((m) => m.name.endsWith(".jpg")) || listed[0];
  if (nested) {
    const buf = await db.mediaGet(nested.name);
    check(`media bytes readable (${nested.name})`, !!buf && buf.length > 0, `${buf?.length} bytes`);
  }

  process.chdir(projectRoot);
  fs.rmSync(fixture, { recursive: true, force: true });

  console.log("\n" + results.join("\n"));
  console.log(`\n${failed === 0 ? "ALL DATABASE-MODE CHECKS PASSED" : `${failed} CHECK(S) FAILED`}\n`);
  process.exit(failed === 0 ? 0 : 1);
}

main().catch((e) => {
  console.error("test crashed:", e);
  process.exit(1);
});
