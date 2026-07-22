import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { emptyTrash } from "@/lib/content";
import { isAuthenticated } from "@/lib/auth";

/** Permanently delete everything in the recycle bin. */
export async function DELETE() {
  if (!(await isAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const removed = await emptyTrash();
  revalidatePath("/admin/leads");
  revalidatePath("/admin");
  return NextResponse.json({ ok: true, removed });
}
