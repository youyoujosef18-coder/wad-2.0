"use client";

import { useState } from "react";

export default function BrandingForm({ initialSettings }: { initialSettings: any }) {
  const [s, setS] = useState(initialSettings);
  const [state, setState] = useState<"idle" | "busy" | "saved" | "error">("idle");

  function set(path: string, value: string) {
    setS((prev: any) => {
      const next = structuredClone(prev);
      const keys = path.split(".");
      let obj = next;
      for (let i = 0; i < keys.length - 1; i++) obj = obj[keys[i]];
      obj[keys[keys.length - 1]] = value;
      return next;
    });
    setState("idle");
  }

  async function save() {
    setState("busy");
    const res = await fetch("/api/content/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(s),
    });
    setState(res.ok ? "saved" : "error");
  }

  const input = "w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-accent-deep";
  const label = "mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500";

  const Field = ({ title, path, placeholder }: { title: string; path: string; placeholder?: string }) => {
    const value = path.split(".").reduce((o: any, k: string) => o?.[k], s) ?? "";
    return (
      <div>
        <label className={label}>{title}</label>
        <input value={value} placeholder={placeholder} onChange={(e) => set(path, e.target.value)} className={input} />
      </div>
    );
  };

  const ColorField = ({ title, path }: { title: string; path: string }) => {
    const value = path.split(".").reduce((o: any, k: string) => o?.[k], s) ?? "#000000";
    return (
      <div>
        <label className={label}>{title}</label>
        <div className="flex gap-2">
          <input type="color" value={value} onChange={(e) => set(path, e.target.value)} className="h-10 w-14 cursor-pointer rounded-lg border border-slate-200 bg-white p-1" />
          <input value={value} onChange={(e) => set(path, e.target.value)} className={input} />
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-4xl space-y-6">
      {/* Identity */}
      <section className="rounded-2xl bg-white p-7 shadow-sm">
        <h2 className="font-heading font-bold text-slate-900">Company Identity</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field title="Company Name" path="brand.companyName" />
          <Field title="Short Name" path="brand.shortName" />
          <Field title="Logo Text" path="brand.logoText" />
          <Field title="Logo Image URL (replaces text logo)" path="brand.logoUrl" placeholder="/uploads/logo.svg" />
          <div className="sm:col-span-2">
            <Field title="Tagline" path="brand.tagline" />
          </div>
        </div>
      </section>

      {/* Colors */}
      <section className="rounded-2xl bg-white p-7 shadow-sm">
        <h2 className="font-heading font-bold text-slate-900">Brand Colors</h2>
        <p className="mt-1 text-xs text-slate-400">Applied site-wide instantly through CSS variables.</p>
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <ColorField title="Primary (dark blue)" path="colors.primary" />
          <ColorField title="Primary Light" path="colors.primaryLight" />
          <ColorField title="Accent" path="colors.accent" />
          <ColorField title="Accent Deep" path="colors.accentDeep" />
          <ColorField title="Surface (light bg)" path="colors.surface" />
        </div>
      </section>

      {/* Hero video */}
      <section className="rounded-2xl bg-white p-7 shadow-sm">
        <h2 className="font-heading font-bold text-slate-900">Homepage Hero Video</h2>
        <p className="mt-1 text-xs text-slate-400">
          Paste the URL of an uploaded MP4 (Media Library → copy URL). Until set, the animated placeholder shows. The video plays autoplay / muted / loop / cover with dark overlay.
        </p>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field title="Video URL (.mp4)" path="hero.videoUrl" placeholder="/uploads/hero.mp4" />
          <Field title="Poster Image URL" path="hero.posterUrl" placeholder="/uploads/hero-poster.jpg" />
        </div>
      </section>

      {/* Contact */}
      <section className="rounded-2xl bg-white p-7 shadow-sm">
        <h2 className="font-heading font-bold text-slate-900">Contact Details</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field title="Phone" path="contact.phone" />
          <Field title="Email" path="contact.email" />
          <Field title="WhatsApp" path="contact.whatsapp" />
          <Field title="Business Hours" path="contact.hours" />
          <div className="sm:col-span-2">
            <Field title="Address" path="contact.address" />
          </div>
        </div>
      </section>

      {/* Social */}
      <section className="rounded-2xl bg-white p-7 shadow-sm">
        <h2 className="font-heading font-bold text-slate-900">Social Media</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          {Object.keys(s.social || {}).map((key) => (
            <Field key={key} title={key} path={`social.${key}`} />
          ))}
        </div>
      </section>

      {/* SEO */}
      <section className="rounded-2xl bg-white p-7 shadow-sm">
        <h2 className="font-heading font-bold text-slate-900">SEO</h2>
        <div className="mt-5 grid gap-5">
          <Field title="Default Title" path="seo.defaultTitle" />
          <Field title="Title Template (%s = page title)" path="seo.titleTemplate" />
          <div>
            <label className={label}>Meta Description</label>
            <textarea
              value={s.seo?.description ?? ""}
              onChange={(e) => set("seo.description", e.target.value)}
              rows={3}
              className={input}
            />
          </div>
          <Field title="Keywords" path="seo.keywords" />
        </div>
      </section>

      {/* sticky save */}
      <div className="sticky bottom-4 flex items-center gap-4 rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-lg backdrop-blur">
        <button
          onClick={save}
          disabled={state === "busy"}
          className="rounded-xl bg-primary px-8 py-3 font-heading text-sm font-bold uppercase tracking-wider text-white transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {state === "busy" ? "Saving…" : "Save Branding"}
        </button>
        {state === "saved" && <p className="text-sm font-semibold text-emerald-600">Saved — refresh the public site to see it live.</p>}
        {state === "error" && <p className="text-sm font-semibold text-red-500">Save failed — check the values and try again.</p>}
      </div>
    </div>
  );
}
