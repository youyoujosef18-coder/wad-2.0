import { NextRequest, NextResponse } from "next/server";
import { addLead, getLeads } from "@/lib/content";
import { isAuthenticated } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body?.name || !body?.email || typeof body.email !== "string" || !body.email.includes("@")) {
      return NextResponse.json({ error: "Name and a valid email are required." }, { status: 400 });
    }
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
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}

export async function GET() {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json(getLeads());
}
