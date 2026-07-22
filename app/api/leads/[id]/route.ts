import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { deleteLead, purgeLead, restoreLead, updateLead } from "@/lib/content";
import { isAuthenticated } from "@/lib/auth";

/** Bust the cached admin pages so a change is never "undone" by a stale render. */
function refreshAdmin() {
  revalidatePath("/admin/leads");
  revalidatePath("/admin");
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const patch = await req.json();

  // `action` drives the recycle-bin operations; otherwise it's a field update.
  if (patch?.action === "restore") {
    const lead = await restoreLead(id);
    if (!lead) return NextResponse.json({ error: "Not found" }, { status: 404 });
    refreshAdmin();
    return NextResponse.json(lead);
  }

  const lead = await updateLead(id, {
    status: patch.status,
    notes: patch.notes,
    assignedTo: patch.assignedTo,
  });
  if (!lead) return NextResponse.json({ error: "Not found" }, { status: 404 });
  refreshAdmin();
  return NextResponse.json(lead);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  // ?permanent=1 purges from the recycle bin; otherwise it's a soft delete.
  const permanent = req.nextUrl.searchParams.get("permanent") === "1";

  const ok = permanent ? await purgeLead(id) : await deleteLead(id);
  if (!ok) return NextResponse.json({ error: "Not found" }, { status: 404 });
  refreshAdmin();
  return NextResponse.json({ ok: true, permanent });
}
