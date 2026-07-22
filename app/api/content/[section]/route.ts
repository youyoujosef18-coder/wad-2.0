import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getContent, isValidSection, saveContent } from "@/lib/content";
import { isAuthenticated } from "@/lib/auth";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ section: string }> }) {
  if (!(await isAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { section } = await params;
  if (!isValidSection(section)) return NextResponse.json({ error: "Unknown section" }, { status: 404 });
  return NextResponse.json(getContent(section));
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ section: string }> }) {
  if (!(await isAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { section } = await params;
  if (!isValidSection(section)) return NextResponse.json({ error: "Unknown section" }, { status: 404 });

  // Parse first — a bad body is a 400.
  let data: unknown;
  try {
    data = await req.json();
    if (data === null || typeof data !== "object") throw new Error("bad");
  } catch {
    return NextResponse.json({ error: "Body must be a valid JSON object." }, { status: 400 });
  }

  // Save separately — a write failure (e.g. a read-only serverless filesystem)
  // is a 500 with a clear, actionable message rather than a misleading 400.
  try {
    await saveContent(section, data);
  } catch (err: any) {
    const code = err?.code ?? "UNKNOWN";
    console.error(`[content] save failed for "${section}" (${code}):`, err);
    const message =
      code === "EROFS"
        ? "This server can't store changes yet — its disk is read-only and no database is configured. Set a DATABASE_URL environment variable and redeploy to enable saving."
        : code === "EPERM" || code === "EACCES" || code === "EBUSY"
          ? `Could not write the file — it looks locked or permission-denied (${code}). Close anything holding content/${section}.json and try again.`
          : code === "ENOSPC"
            ? "Could not save: the storage is full."
            : `Could not save the change (${code}). Please try again.`;
    return NextResponse.json({ error: message, code }, { status: 500 });
  }

  // Make the edit visible immediately, ahead of the client router-cache window.
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
