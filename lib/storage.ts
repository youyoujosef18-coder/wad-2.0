import fs from "fs";
import path from "path";

/**
 * Persistent storage locations.
 *
 * Locally (and on any host with a writable project dir) everything reads and
 * writes in place — DATA_DIR is unset, so it resolves to the project root and
 * behaviour is identical to before.
 *
 * On a serverless-ish / redeploy-resetting host, point DATA_DIR at a mounted
 * persistent volume (e.g. Railway/Render disk mounted at /data and
 * DATA_DIR=/data). On first boot the volume is empty, so we seed it once with
 * the content, leads and uploaded media that shipped in the deployment. From
 * then on all admin edits, new leads and uploads live on the volume and
 * survive every future redeploy.
 */

const BUNDLE_DIR = process.cwd();
export const DATA_ROOT = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : BUNDLE_DIR;

export const CONTENT_DIR = path.join(DATA_ROOT, "content");
export const LEADS_DIR = path.join(DATA_ROOT, "data");
export const UPLOADS_DIR = path.join(DATA_ROOT, "public", "uploads");

/**
 * Write a file, retrying briefly on transient locks.
 *
 * On Windows a write can fail with EPERM/EBUSY when another process (an editor,
 * antivirus, OneDrive sync) momentarily holds the file. Those are transient and
 * succeed on a retry — unlike EROFS, which means the filesystem really is
 * read-only and retrying is pointless.
 */
export function writeFileSafeSync(file: string, data: string | Buffer): void {
  let lastErr: any;
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      fs.writeFileSync(file, data);
      return;
    } catch (err: any) {
      lastErr = err;
      if (err?.code === "EROFS") throw err; // never retry a read-only filesystem
      if (err?.code !== "EPERM" && err?.code !== "EBUSY" && err?.code !== "EACCES") throw err;
      // brief synchronous backoff (10ms, 20ms, 40ms) before retrying
      const until = Date.now() + 10 * 2 ** attempt;
      while (Date.now() < until) {
        /* wait */
      }
    }
  }
  throw lastErr;
}

/**
 * Turn a failed write into a message that says what actually went wrong.
 *
 * Without this a storage error surfaces as a bare 500, which the admin UI can
 * only report as a generic "that didn't save" — true, but useless for fixing it.
 *
 * `subject` completes the sentence "Could not save …".
 */
export function describeWriteError(err: any, subject: string): string {
  const code = err?.code;
  if (code === "EROFS")
    return `This server can't store ${subject} — its disk is read-only and no database is configured. Set a DATABASE_URL environment variable and redeploy to enable saving.`;
  if (code === "EPERM" || code === "EACCES" || code === "EBUSY")
    return `Could not save ${subject} — the data file looks locked or permission-denied (${code}). Close anything holding it open and try again.`;
  if (code === "ENOSPC") return `Could not save ${subject}: the storage is full.`;
  return `Could not save ${subject}${err?.message ? `: ${err.message}` : "."}`;
}

let seeded = false;

/** Copy the deployment's default content/leads/media onto an empty volume, once. */
export function ensureSeeded(): void {
  if (seeded) return;
  seeded = true;
  if (DATA_ROOT === BUNDLE_DIR) return; // writing in place — nothing to seed

  try {
    if (!fs.existsSync(path.join(CONTENT_DIR, "settings.json"))) {
      fs.cpSync(path.join(BUNDLE_DIR, "content"), CONTENT_DIR, { recursive: true });
    }
    if (!fs.existsSync(path.join(LEADS_DIR, "leads.json"))) {
      fs.mkdirSync(LEADS_DIR, { recursive: true });
      const src = path.join(BUNDLE_DIR, "data", "leads.json");
      if (fs.existsSync(src)) fs.copyFileSync(src, path.join(LEADS_DIR, "leads.json"));
    }
    if (!fs.existsSync(UPLOADS_DIR)) {
      const src = path.join(BUNDLE_DIR, "public", "uploads");
      if (fs.existsSync(src)) fs.cpSync(src, UPLOADS_DIR, { recursive: true });
      else fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    }
  } catch (err) {
    // Seeding is best-effort; a partial failure shouldn't crash the app.
    console.error("[storage] seed failed:", err);
  }
}
