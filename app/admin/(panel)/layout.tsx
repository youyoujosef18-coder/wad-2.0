import { redirect } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";
import AdminNav from "@/components/admin/AdminNav";

export const metadata = { title: "Admin Dashboard", robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!(await isAuthenticated())) redirect("/admin/login");

  // The admin is English-only by design — pin it LTR so it stays usable
  // even when the visitor's site locale cookie is Arabic (which sets html dir="rtl").
  return (
    <div data-admin-root dir="ltr" lang="en" className="flex min-h-screen bg-slate-100">
      <AdminNav />
      <main className="min-w-0 flex-1 p-6 lg:p-10">{children}</main>
    </div>
  );
}
