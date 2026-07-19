"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: "M4 13h6V4H4v9Zm10 7h6v-9h-6v9ZM4 20h6v-4H4v4Zm10-11h6V4h-6v5Z" },
  { href: "/admin/leads", label: "Lead Manager", icon: "M16 11a4 4 0 1 0-8 0m8 0a4 4 0 0 1-8 0m8 0c2.5 0 4.5 2 4.5 4.5V20h-17v-4.5C3.5 13 5.5 11 8 11" },
  { href: "/admin/branding", label: "Branding", icon: "M12 3a9 9 0 1 0 9 9c0-1.5-1.2-2.5-2.6-2.5H16a2.5 2.5 0 0 1 0-5h.5C17 4.5 15 3 12 3Zm-5 8.5a1.5 1.5 0 1 1 0 .01M10 7.5a1.5 1.5 0 1 1 0 .01" },
  { href: "/admin/content", label: "Content (CMS)", icon: "M4 5h16M4 12h16M4 19h10" },
  { href: "/admin/media", label: "Media Library", icon: "M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6Zm3 9 3.5-4 2.5 3 2-2.5L18 15" },
];

export default function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const nav = (
    <>
      <div className="flex items-center gap-2.5 px-2">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-accent/15 ring-1 ring-accent/40">
          <svg viewBox="0 0 24 24" className="h-5 w-5 fill-accent">
            <path d="M12 2.5c3.5 4.5 6.5 8 6.5 11.5a6.5 6.5 0 1 1-13 0C5.5 10.5 8.5 7 12 2.5Z" />
          </svg>
        </span>
        <div>
          <p className="font-heading text-sm font-bold text-white">Admin Panel</p>
          <p className="text-[10px] uppercase tracking-widest text-white/40">Website CMS</p>
        </div>
      </div>

      <nav className="mt-8 flex-1 space-y-1">
        {NAV.map((item) => {
          const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                active ? "bg-accent/15 text-accent" : "text-white/60 hover:bg-white/5 hover:text-white"
              }`}
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d={item.icon} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-1 border-t border-white/10 pt-4">
        <Link href="/" target="_blank" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-white/60 hover:bg-white/5 hover:text-white">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M10 6H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4M14 4h6v6M20 4l-9 9" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          View Website
        </Link>
        <button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-white/60 hover:bg-red-500/10 hover:text-red-400">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M9 21H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3m7 14 5-5-5-5m5 5H9" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Sign Out
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* mobile top bar */}
      <div className="fixed inset-x-0 top-0 z-40 flex items-center justify-between bg-primary px-4 py-3 lg:hidden">
        <p className="font-heading text-sm font-bold text-white">Admin Panel</p>
        <button onClick={() => setOpen(!open)} className="text-white">
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 flex flex-col bg-primary p-5 lg:hidden">
          <button onClick={() => setOpen(false)} className="self-end text-white/60">✕</button>
          {nav}
        </div>
      )}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-primary p-5 lg:flex">{nav}</aside>
      <div className="h-12 lg:hidden" />
    </>
  );
}
