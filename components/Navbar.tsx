"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { useTr } from "@/components/LocaleProvider";

interface NavItem {
  label: string;
  href: string;
}

export default function Navbar({
  logoText,
  logoUrl,
  logoSize = 36,
  items,
}: {
  logoText: string;
  logoUrl?: string;
  /** Logo height in px, set from Admin → Branding. */
  logoSize?: number;
  items: NavItem[];
}) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const t = useTr();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled ? "glass !bg-[color:var(--brand-primary)]/85 shadow-xl shadow-black/20" : "bg-transparent"
      }`}
    >
      {/* min-h (not fixed h) so a larger logo grows the bar instead of overflowing */}
      <div className="mx-auto flex min-h-18 max-w-7xl items-center justify-between px-5 py-3 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logoUrl}
              alt={logoText}
              style={{ height: `${logoSize}px` }}
              className="w-auto max-w-[55vw] object-contain transition-[height] duration-200"
            />
          ) : (
            <>
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-accent/15 ring-1 ring-accent/40">
                <svg viewBox="0 0 24 24" className="h-5 w-5 fill-accent">
                  <path d="M12 2.5c3.5 4.5 6.5 8 6.5 11.5a6.5 6.5 0 1 1-13 0C5.5 10.5 8.5 7 12 2.5Z" />
                </svg>
              </span>
              <span className="font-heading text-lg font-bold tracking-wide text-white">{logoText}</span>
            </>
          )}
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {items.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                  active ? "bg-white/10 text-accent" : "text-white/80 hover:bg-white/5 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/quote"
            className="btn-liquid mx-3 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-primary transition-transform hover:scale-105"
          >
            {t("Request a Quote")}
          </Link>
          <LanguageSwitcher tone="dark" />
        </nav>

        <div className="flex items-center gap-2 lg:hidden">
          <LanguageSwitcher tone="dark" />
          <button
            aria-label="Toggle menu"
            onClick={() => setOpen((v) => !v)}
            className="grid h-10 w-10 place-items-center rounded-lg text-white"
          >
            <div className="space-y-1.5">
              <span className={`block h-0.5 w-6 bg-current transition-transform ${open ? "translate-y-2 rotate-45" : ""}`} />
              <span className={`block h-0.5 w-6 bg-current transition-opacity ${open ? "opacity-0" : ""}`} />
              <span className={`block h-0.5 w-6 bg-current transition-transform ${open ? "-translate-y-2 -rotate-45" : ""}`} />
            </div>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="glass overflow-hidden !bg-[color:var(--brand-primary)]/95 lg:hidden"
          >
            <div className="space-y-1 px-5 py-4">
              {items.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="block rounded-lg px-4 py-3 text-white/85 hover:bg-white/10"
                >
                  {item.label}
                </Link>
              ))}
              <Link href="/quote" className="mt-2 block rounded-lg bg-accent px-4 py-3 text-center font-semibold text-primary">
                {t("Request a Quote")}
              </Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
