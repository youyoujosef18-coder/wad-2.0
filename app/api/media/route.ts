import fs from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { UPLOADS_DIR as UPLOAD_DIR, ensureSeeded } from "@/lib/storage";

const ALLOWED = [".jpg", ".jpeg", ".png", ".webp", ".gif", ".svg", ".mp4", ".webm", ".pdf", ".ico"];
const MAX_SIZE = 100 * 1024 * 1024; // 100 MB

function listFiles() {
  ensureSeeded();
  if (!fs.existsSync(UPLOAD_DIR)) return [];
  return fs
    .readdirSync(UPLOAD_DIR)
    .filter((f) => fs.statSync(path.join(UPLOAD_DIR, f)).isFile())
    .map((f) => {
      const stat = fs.statSync(path.join(UPLOAD_DIR, f));
      return { name: f, url: `/uploads/${f}`, size: stat.size, modified: stat.mtime.toISOString() };
    })
    .sort((a, b) => b.modified.localeCompare(a.modified));
}

export async function GET() {
  if (!(await isAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json(listFiles());
}

export async function POST(req: NextRequest) {
  if (!(await isAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "No file provided." }, { status: 400 });
  if (file.size > MAX_SIZE) return NextResponse.json({ error: "File exceeds 100 MB limit." }, { status: 400 });

  const ext = path.extname(file.name).toLowerCase();
  if (!ALLOWED.includes(ext)) {
    return NextResponse.json({ error: `File type ${ext || "(none)"} not allowed.` }, { status: 400 });
  }
  const safeBase = path.basename(file.name, ext).replace(/[^a-zA-Z0-9-_]/g, "-").slice(0, 60) || "file";
  const name = `${safeBase}-${Date.now().toString(36)}${ext}`;

  try {
    ensureSeeded();
    if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    fs.writeFileSync(path.join(UPLOAD_DIR, name), Buffer.from(await file.arrayBuffer()));
  } catch (err: any) {
    const readOnly = err?.code === "EROFS" || err?.code === "EACCES" || err?.code === "EPERM";
    return NextResponse.json(
      {
        error: readOnly
          ? "Uploads are disabled on this host: its filesystem is read-only. Deploy on a host with a persistent disk (see DEPLOY.md) to enable uploads."
          : "Could not save the file. Please try again.",
      },
      { status: 500 },
    );
  }
  return NextResponse.json({ ok: true, url: `/uploads/${name}`, name });
}

export async function DELETE(req: NextRequest) {
  if (!(await isAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { name } = await req.json().catch(() => ({}));
  if (!name || typeof name !== "string") return NextResponse.json({ error: "Name required." }, { status: 400 });
  const target = path.join(UPLOAD_DIR, path.basename(name));
  if (!fs.existsSync(target)) return NextResponse.json({ error: "Not found." }, { status: 404 });
  fs.unlinkSync(target);
  return NextResponse.json({ ok: true });
}
