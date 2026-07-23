"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useTr } from "@/components/LocaleProvider";

const FORM_TITLES: Record<string, string> = {
  contact: "Send Us a Message",
  quote: "Request a Quote",
  maintenance: "Maintenance Request",
  consultation: "Technical Consultation",
  distributor: "Become a Distributor",
  partnership: "Partnership Enquiry",
  datasheet: "Download Datasheet",
};

export default function LeadForm({
  type = "contact",
  service,
  compact = false,
  dark = false,
  title,
}: {
  type?: string;
  service?: string;
  compact?: boolean;
  dark?: boolean;
  title?: string;
}) {
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const t = useTr();

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("busy");
    setErrorMsg("");
    const fd = new FormData(e.currentTarget);
    const payload = Object.fromEntries(fd.entries());
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, type, service: service || payload.service, page: window.location.pathname }),
      });
      if (res.ok) {
        setState("done");
      } else {
        const body = await res.json().catch(() => ({}));
        setErrorMsg(body?.error || "");
        setState("error");
      }
    } catch {
      setErrorMsg(t("Could not reach the server — check your connection and try again."));
      setState("error");
    }
  }

  const inputCls = dark
    ? "w-full rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm text-white placeholder-white/40 outline-none transition-colors focus:border-accent"
    : "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder-slate-400 outline-none transition-colors focus:border-accent-deep";
  const labelCls = `mb-1.5 block text-xs font-semibold uppercase tracking-wider ${dark ? "text-white/60" : "text-slate-500"}`;

  if (state === "done") {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className={`rounded-2xl p-10 text-center ${dark ? "glass text-white" : "border border-slate-200 bg-surface"}`}
      >
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-accent/15">
          <svg viewBox="0 0 24 24" className="h-7 w-7 stroke-accent-deep" fill="none" strokeWidth="2.2">
            <path d="m5 13 4 4 10-10" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <h3 className={`mt-4 font-heading text-xl font-bold ${dark ? "text-white" : "text-primary"}`}>{t("Received — thank you.")}</h3>
        <p className={`mt-2 text-sm ${dark ? "text-white/70" : "text-slate-600"}`}>
          {t("Our engineering team will get back to you within 48 hours.")}
        </p>
      </motion.div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      {title !== "" && (
        <h3 className={`font-heading text-xl font-bold ${dark ? "text-white" : "text-primary"}`}>
          {title || t(FORM_TITLES[type] || "Get in Touch")}
        </h3>
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={labelCls}>{t("Full Name")} *</label>
          <input name="name" required placeholder={t("Full Name")} className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>{t("Company")}</label>
          <input name="company" placeholder={t("Company")} className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>{t("Email")} *</label>
          <input name="email" type="email" required placeholder="name@company.com" className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>{t("Phone")}</label>
          <input name="phone" placeholder="+213 000 00 00 00" className={inputCls} />
        </div>
        {!compact && (
          <>
            <div>
              <label className={labelCls}>{t("Country")}</label>
              <input name="country" placeholder={t("Country")} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>{t("Industry")}</label>
              <select name="industry" className={inputCls} defaultValue="">
                <option value="" disabled>{t("Select industry")}</option>
                {["Industrial", "Municipal", "Food & Beverage", "Healthcare", "Hospitality", "Oil & Gas", "Power", "Other"].map((i) => (
                  <option key={i} value={i}>{t(i)}</option>
                ))}
              </select>
            </div>
          </>
        )}
        {!service && !compact && (
          <div className="sm:col-span-2">
            <label className={labelCls}>{t("Service of Interest")}</label>
            <select name="service" className={inputCls} defaultValue="">
              <option value="">{t("Not sure yet")}</option>
              {["Reverse Osmosis", "Ultrafiltration", "Water Softening", "Demineralization", "Wastewater Treatment", "UV / Ozone Disinfection", "Maintenance", "Automation & SCADA", "Other"].map((s) => (
                <option key={s} value={s}>{t(s)}</option>
              ))}
            </select>
          </div>
        )}
      </div>
      <div>
        <label className={labelCls}>{t("Message")}</label>
        <textarea
          name="message"
          rows={compact ? 3 : 5}
          required={type === "quote"}
          placeholder={t("Describe your requirement…")}
          className={inputCls}
        />
      </div>
      {state === "error" && (
        <p className="text-sm font-medium text-red-500">
          {errorMsg || t("Something went wrong — please try again or email us directly.")}
        </p>
      )}
      <button
        disabled={state === "busy"}
        className="btn-liquid w-full rounded-xl bg-accent px-6 py-3.5 font-heading text-sm font-bold uppercase tracking-wider text-primary transition-transform hover:scale-[1.01] disabled:opacity-60 sm:w-auto sm:px-10"
      >
        {state === "busy" ? t("Sending…") : t("Submit")}
      </button>
    </form>
  );
}
