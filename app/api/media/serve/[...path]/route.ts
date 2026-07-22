import fs from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { UPLOADS_DIR, ensureSeeded } from "@/lib/storage";
import { DB_MODE, mediaGet } from "@/lib/db";

/**
 * Streams uploaded media from the persistent data directory.
 *
 * A rewrite (see next.config.mjs) maps every `/uploads/*` request here, so the
 * logo, hero video, product and reference images are served from wherever the
 * uploads actually live — the project folder locally, or a mounted volume in
 * production — without relying on Next's build-time static `public/` snapshot.
 */

const CONTENT_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".pdf": "application/pdf",
};

export async function GET(_req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path: parts } = await params;
  const rel = parts.map((p) => decodeURIComponent(p)).join("/");

  // Database mode: media lives in the DB, not on disk.
  if (DB_MODE) {
    if (rel.includes("..")) return new NextResponse("Forbidden", { status: 403 });
    const buf = await mediaGet(rel);
    if (!buf) return new NextResponse("Not found", { status: 404 });
    const ext = path.extname(rel).toLowerCase();
    return new NextResponse(new Uint8Array(buf), {
      status: 200,
      headers: {
        "Content-Type": CONTENT_TYPES[ext] ?? "application/octet-stream",
        "Content-Length": String(buf.length),
        "Cache-Control": "public, max-age=3600",
      },
    });
  }

  ensureSeeded();
  // Resolve safely inside UPLOADS_DIR — reject any traversal attempt.
  const target = path.resolve(UPLOADS_DIR, rel);
  if (target !== UPLOADS_DIR && !target.startsWith(UPLOADS_DIR + path.sep)) {
    return new NextResponse("Forbidden", { status: 403 });
  }
  if (!fs.existsSync(target) || !fs.statSync(target).isFile()) {
    return new NextResponse("Not found", { status: 404 });
  }

  const ext = path.extname(target).toLowerCase();
  const data = fs.readFileSync(target);
  return new NextResponse(data, {
    status: 200,
    headers: {
      "Content-Type": CONTENT_TYPES[ext] ?? "application/octet-stream",
      "Content-Length": String(data.length),
      "Cache-Control": "public, max-age=3600",
    },
  });
}
