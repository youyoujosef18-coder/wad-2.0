"use client";

import { useEffect, useRef, useState } from "react";
import { LOCALES, LOCALE_META, LOCALE_COOKIE, type Locale } from "@/lib/i18n";
import { useLocale } from "@/components/LocaleProvider";

export default function LanguageSwitcher({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const current = useLocale();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  function choose(l: Locale) {
    document.cookie = `${LOCALE_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`;
    setOpen(false);
    // Full reload guarantees <html lang/dir>, fonts and every server-rendered
    // string flip cleanly for the new language (incl. RTL for Arabic).
    window.location.reload();
  }

  const btnColor =
    tone === "dark"
      ? "border-white/20 text-white/80 hover:border-accent hover:text-accent"
      : "border-slate-200 text-slate-600 hover:border-accent-deep hover:text-accent-deep";

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Change language"
        className={`flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-bold uppercase tracking-wider transition-colors ${btnColor}`}
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c2.5 2.7 4 5.7 4 9s-1.5 6.3-4 9c-2.5-2.7-4-5.7-4-9s1.5-6.3 4-9Z" />
        </svg>
        {LOCALE_META[current].short}
        <svg viewBox="0 0 24 24" className={`h-3 w-3 transition-transform ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && (
        <div className="absolute end-0 top-full z-50 mt-2 w-40 overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-2xl shadow-black/20">
          {LOCALES.map((l) => (
            <button
              key={l}
              onClick={() => choose(l)}
              dir={LOCALE_META[l].dir}
              className={`flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                l === current ? "bg-accent/10 text-accent-deep" : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <span>{LOCALE_META[l].label}</span>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">{LOCALE_META[l].short}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
