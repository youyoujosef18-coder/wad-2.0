import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { emptyTrash } from "@/lib/content";
import { describeWriteError } from "@/lib/storage";
import { isAuthenticated } from "@/lib/auth";

/** Permanently delete everything in the recycle bin. */
export async function DELETE() {
  if (!(await isAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const removed = await emptyTrash();
    revalidatePath("/admin/leads");
    revalidatePath("/admin");
    return NextResponse.json({ ok: true, removed });
  } catch (err) {
    console.error("[leads] empty trash failed:", err);
    return NextResponse.json({ error: describeWriteError(err, "the change") }, { status: 500 });
  }
}
