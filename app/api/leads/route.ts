import { NextRequest, NextResponse } from "next/server";
import { addLead, getLeads } from "@/lib/content";
import { describeWriteError } from "@/lib/storage";
import { isAuthenticated } from "@/lib/auth";

export async function POST(req: NextRequest) {
  // A malformed or invalid body is the sender's fault → 400.
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Malformed request body." }, { status: 400 });
  }
  if (!body?.name || !body?.email || typeof body.email !== "string" || !body.email.includes("@")) {
    return NextResponse.json({ error: "Name and a valid email are required." }, { status: 400 });
  }

  // A failure past this point is the server's (e.g. a read-only disk). Report the
  // real cause with a 500 rather than swallowing it as a misleading "invalid".
  try {
    const lead = await addLead({
      type: String(body.type || "contact"),
      name: String(body.name).slice(0, 200),
      company: body.company ? String(body.company).slice(0, 200) : undefined,
      email: String(body.email).slice(0, 200),
      phone: body.phone ? String(body.phone).slice(0, 60) : undefined,
      country: body.country ? String(body.country).slice(0, 100) : undefined,
      industry: body.industry ? String(body.industry).slice(0, 100) : undefined,
      service: body.service ? String(body.service).slice(0, 200) : undefined,
      message: body.message ? String(body.message).slice(0, 5000) : undefined,
      page: body.page ? String(body.page).slice(0, 300) : undefined,
    });
    return NextResponse.json({ ok: true, id: lead.id });
  } catch (err) {
    console.error("[leads] submission failed:", err);
    return NextResponse.json({ error: describeWriteError(err, "your message") }, { status: 500 });
  }
}

export async function GET() {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json(getLeads());
}
