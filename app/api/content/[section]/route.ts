import { NextRequest, NextResponse } from "next/server";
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
  try {
    const data = await req.json();
    if (data === null || typeof data !== "object") throw new Error("bad");
    saveContent(section, data);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Body must be valid JSON object." }, { status: 400 });
  }
}
