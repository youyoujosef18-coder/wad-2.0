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
    saveContent(section, data);
  } catch (err: any) {
    const readOnly = err?.code === "EROFS" || err?.code === "EACCES" || err?.code === "EPERM";
    return NextResponse.json(
      {
        error: readOnly
          ? "Saving is disabled on this host: its filesystem is read-only. Deploy on a host with a persistent disk (see DEPLOY.md) so admin changes can be saved."
          : "Could not save the change. Please try again.",
      },
      { status: 500 },
    );
  }

  // Make the edit visible immediately, ahead of the client router-cache window.
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
