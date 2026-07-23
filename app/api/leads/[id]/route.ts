import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { deleteLead, purgeLead, restoreLead, updateLead } from "@/lib/content";
import { describeWriteError } from "@/lib/storage";
import { isAuthenticated } from "@/lib/auth";

/** Bust the cached admin pages so a change is never "undone" by a stale render. */
function refreshAdmin() {
  revalidatePath("/admin/leads");
  revalidatePath("/admin");
}

const GONE = "That lead no longer exists — refresh the page.";

/** Log the real error server-side, return a message the admin can act on. */
function storageFailure(action: string, id: string, err: unknown) {
  console.error(`[leads] ${action} ${id} failed:`, err);
  return NextResponse.json({ error: describeWriteError(err, "the change") }, { status: 500 });
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  let patch: any;
  try {
    patch = await req.json();
  } catch {
    return NextResponse.json({ error: "Malformed request body." }, { status: 400 });
  }

  try {
    // `action` drives the recycle-bin operations; otherwise it's a field update.
    if (patch?.action === "restore") {
      const lead = await restoreLead(id);
      if (!lead) return NextResponse.json({ error: GONE }, { status: 404 });
      refreshAdmin();
      return NextResponse.json(lead);
    }

    const lead = await updateLead(id, {
      status: patch.status,
      notes: patch.notes,
      assignedTo: patch.assignedTo,
    });
    if (!lead) return NextResponse.json({ error: GONE }, { status: 404 });
    refreshAdmin();
    return NextResponse.json(lead);
  } catch (err) {
    return storageFailure(patch?.action === "restore" ? "restore" : "update", id, err);
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  // ?permanent=1 purges from the recycle bin; otherwise it's a soft delete.
  const permanent = req.nextUrl.searchParams.get("permanent") === "1";

  try {
    const ok = permanent ? await purgeLead(id) : await deleteLead(id);
    if (!ok) return NextResponse.json({ error: GONE }, { status: 404 });
    refreshAdmin();
    return NextResponse.json({ ok: true, permanent });
  } catch (err) {
    return storageFailure(permanent ? "purge" : "delete", id, err);
  }
}
