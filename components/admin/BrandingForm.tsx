"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

/* ------------------------------------------------------------------ helpers */

function getPath(obj: any, path: string) {
  return path.split(".").reduce((o: any, k: string) => o?.[k], obj);
}
function withPath(obj: any, path: string, value: string) {
  const next = structuredClone(obj);
  const keys = path.split(".");
  let cur = next;
  for (let i = 0; i < keys.length - 1; i++) cur = cur[keys[i]];
  cur[keys[keys.length - 1]] = value;
  return next;
}

const inputCls =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-accent-deep";
const labelCls = "mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500";

/* ---- Field / ColorField are top-level so their inputs keep focus on typing */

function Field({
  title,
  path,
  value,
  onChange,
  placeholder,
}: {
  title: string;
  path: string;
  value: string;
  onChange: (path: string, v: string) => void;
  placeholder?: string;
}) {
  return (
    <div>
      <label className={labelCls}>{title}</label>
      <input value={value ?? ""} placeholder={placeholder} onChange={(e) => onChange(path, e.target.value)} className={inputCls} />
    </div>
  );
}

function ColorField({
  title,
  path,
  value,
  onChange,
}: {
  title: string;
  path: string;
  value: string;
  onChange: (path: string, v: string) => void;
}) {
  return (
    <div>
      <label className={labelCls}>{title}</label>
      <div className="flex gap-2">
        <input
          type="color"
          value={value || "#000000"}
          onChange={(e) => onChange(path, e.target.value)}
          className="h-10 w-14 cursor-pointer rounded-lg border border-slate-200 bg-white p-1"
        />
        <input value={value ?? ""} onChange={(e) => onChange(path, e.target.value)} className={inputCls} />
      </div>
    </div>
  );
}

/* ------------------------------------------------- direct media upload field */

function MediaUploadField({
  title,
  hint,
  kind,
  accept,
  value,
  onPickUrl, // set the URL in local state (used for the "paste a URL" box)
  onUploaded, // upload a file → set + persist live in one step
}: {
  title: string;
  hint?: string;
  kind: "image" | "video";
  accept: string;
  value: string;
  onPickUrl: (url: string) => void;
  onUploaded: (url: string) => Promise<void> | void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function handleFile(file: File) {
    setBusy(true);
    setErr("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/media", { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.url) {
        await onUploaded(data.url);
      } else {
        setErr(data.error || "Upload failed.");
      }
    } catch {
      setErr("Upload failed — please try again.");
    } finally {
      setBusy(false);
      if (ref.current) ref.current.value = "";
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5">
      <label className={labelCls}>{title}</label>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        {/* live preview of the current media */}
        <div className="grid h-24 w-40 shrink-0 place-items-center overflow-hidden rounded-xl border border-slate-200 bg-[repeating-conic-gradient(#e2e8f0_0deg_90deg,#f8fafc_90deg_180deg)] bg-[length:16px_16px]">
          {value ? (
            kind === "video" ? (
              // eslint-disable-next-line jsx-a11y/media-has-caption
              <video src={value} className="h-full w-full object-cover" muted loop autoPlay playsInline />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={value} alt="preview" className="h-full w-full object-contain p-2" />
            )
          ) : (
            <span className="px-2 text-center text-[10px] font-medium uppercase tracking-wider text-slate-400">No {kind} yet</span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <input ref={ref} type="file" accept={accept} className="hidden" onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => ref.current?.click()}
              disabled={busy}
              className="btn-liquid inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 16V4m0 0 4 4m-4-4-4 4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {busy ? "Uploading…" : `Upload ${kind}`}
            </button>
            {value && (
              <button
                type="button"
                onClick={() => onUploaded("")}
                disabled={busy}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:border-red-300 hover:text-red-600 disabled:opacity-60"
              >
                Remove
              </button>
            )}
          </div>

          <input
            value={value ?? ""}
            onChange={(e) => onPickUrl(e.target.value)}
            placeholder="…or paste a URL"
            className={`${inputCls} mt-2`}
          />

          {err && <p className="mt-2 text-xs font-medium text-red-500">{err}</p>}
          {hint && !err && <p className="mt-2 text-xs text-slate-400">{hint}</p>}
        </div>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------- form */

export default function BrandingForm({ initialSettings }: { initialSettings: any }) {
  const router = useRouter();
  const [s, setS] = useState(initialSettings);
  const [state, setState] = useState<"idle" | "busy" | "saved" | "error">("idle");
  const [flash, setFlash] = useState("");

  function set(path: string, value: string) {
    setS((prev: any) => withPath(prev, path, value));
    setState("idle");
  }

  // Returns null on success, or the server's error message on failure.
  async function persist(next: any): Promise<string | null> {
    try {
      const res = await fetch("/api/content/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      });
      if (res.ok) {
        router.refresh(); // reflect the change across the admin immediately
        return null;
      }
      const body = await res.json().catch(() => ({}));
      return body.error || "Save failed — please try again.";
    } catch {
      return "Save failed — could not reach the server.";
    }
  }

  async function save() {
    setState("busy");
    const err = await persist(s);
    setFlash(err || "");
    setState(err ? "error" : "saved");
  }

  // Upload path: set the field AND persist immediately, so the logo / hero
  // updates go live in a single click.
  async function uploadApply(path: string, url: string) {
    const next = withPath(s, path, url);
    setS(next);
    setState("busy");
    const err = await persist(next);
    setState(err ? "error" : "saved");
    setFlash(err || (url ? "Uploaded and applied — it’s live on the site now." : "Removed and applied."));
  }

  return (
    <div className="max-w-4xl space-y-6">
      {/* Identity */}
      <section className="rounded-2xl bg-white p-7 shadow-sm">
        <h2 className="font-heading font-bold text-slate-900">Company Identity</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field title="Company Name" path="brand.companyName" value={getPath(s, "brand.companyName")} onChange={set} />
          <Field title="Short Name" path="brand.shortName" value={getPath(s, "brand.shortName")} onChange={set} />
          <Field title="Logo Text (shown if no logo image)" path="brand.logoText" value={getPath(s, "brand.logoText")} onChange={set} />
          <Field title="Tagline" path="brand.tagline" value={getPath(s, "brand.tagline")} onChange={set} />
        </div>

        {/* ▶ Direct logo upload */}
        <div className="mt-5">
          <MediaUploadField
            title="Logo Image"
            kind="image"
            accept="image/png,image/jpeg,image/svg+xml,image/webp"
            value={getPath(s, "brand.logoUrl") || ""}
            onPickUrl={(url) => set("brand.logoUrl", url)}
            onUploaded={(url) => uploadApply("brand.logoUrl", url)}
            hint="PNG / SVG with a transparent background looks best. Replaces the text logo in the navbar and footer."
          />
        </div>
      </section>

      {/* Colors */}
      <section className="rounded-2xl bg-white p-7 shadow-sm">
        <h2 className="font-heading font-bold text-slate-900">Brand Colors</h2>
        <p className="mt-1 text-xs text-slate-400">Applied site-wide instantly through CSS variables.</p>
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <ColorField title="Primary (dark blue)" path="colors.primary" value={getPath(s, "colors.primary")} onChange={set} />
          <ColorField title="Primary Light" path="colors.primaryLight" value={getPath(s, "colors.primaryLight")} onChange={set} />
          <ColorField title="Accent" path="colors.accent" value={getPath(s, "colors.accent")} onChange={set} />
          <ColorField title="Accent Deep" path="colors.accentDeep" value={getPath(s, "colors.accentDeep")} onChange={set} />
          <ColorField title="Surface (light bg)" path="colors.surface" value={getPath(s, "colors.surface")} onChange={set} />
        </div>
      </section>

      {/* Hero video */}
      <section className="rounded-2xl bg-white p-7 shadow-sm">
        <h2 className="font-heading font-bold text-slate-900">Homepage Hero Video</h2>
        <p className="mt-1 text-xs text-slate-400">
          Upload an MP4 and it plays full-screen behind the homepage hero (autoplay / muted / loop / cover, with a dark overlay).
          A short, compressed clip (≈ 720p, under ~15 MB) keeps the site fast.
        </p>
        <div className="mt-5 grid gap-5">
          <MediaUploadField
            title="Hero Background Video"
            kind="video"
            accept="video/mp4,video/webm"
            value={getPath(s, "hero.videoUrl") || ""}
            onPickUrl={(url) => set("hero.videoUrl", url)}
            onUploaded={(url) => uploadApply("hero.videoUrl", url)}
            hint="No video? An animated water placeholder shows instead."
          />
          <MediaUploadField
            title="Poster Image (shown while the video loads)"
            kind="image"
            accept="image/png,image/jpeg,image/webp"
            value={getPath(s, "hero.posterUrl") || ""}
            onPickUrl={(url) => set("hero.posterUrl", url)}
            onUploaded={(url) => uploadApply("hero.posterUrl", url)}
          />
        </div>
      </section>

      {/* Contact */}
      <section className="rounded-2xl bg-white p-7 shadow-sm">
        <h2 className="font-heading font-bold text-slate-900">Contact Details</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field title="Phone" path="contact.phone" value={getPath(s, "contact.phone")} onChange={set} />
          <Field title="Email" path="contact.email" value={getPath(s, "contact.email")} onChange={set} />
          <Field title="WhatsApp" path="contact.whatsapp" value={getPath(s, "contact.whatsapp")} onChange={set} />
          <Field title="Business Hours" path="contact.hours" value={getPath(s, "contact.hours")} onChange={set} />
          <div className="sm:col-span-2">
            <Field title="Address" path="contact.address" value={getPath(s, "contact.address")} onChange={set} />
          </div>
        </div>
      </section>

      {/* Social */}
      <section className="rounded-2xl bg-white p-7 shadow-sm">
        <h2 className="font-heading font-bold text-slate-900">Social Media</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          {Object.keys(s.social || {}).map((key) => (
            <Field key={key} title={key} path={`social.${key}`} value={getPath(s, `social.${key}`)} onChange={set} />
          ))}
        </div>
      </section>

      {/* SEO */}
      <section className="rounded-2xl bg-white p-7 shadow-sm">
        <h2 className="font-heading font-bold text-slate-900">SEO</h2>
        <div className="mt-5 grid gap-5">
          <Field title="Default Title" path="seo.defaultTitle" value={getPath(s, "seo.defaultTitle")} onChange={set} />
          <Field title="Title Template (%s = page title)" path="seo.titleTemplate" value={getPath(s, "seo.titleTemplate")} onChange={set} />
          <div>
            <label className={labelCls}>Meta Description</label>
            <textarea value={s.seo?.description ?? ""} onChange={(e) => set("seo.description", e.target.value)} rows={3} className={inputCls} />
          </div>
          <Field title="Keywords" path="seo.keywords" value={getPath(s, "seo.keywords")} onChange={set} />
        </div>
      </section>

      {/* sticky save */}
      <div className="sticky bottom-4 flex flex-wrap items-center gap-4 rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-lg backdrop-blur">
        <button
          onClick={save}
          disabled={state === "busy"}
          className="rounded-xl bg-primary px-8 py-3 font-heading text-sm font-bold uppercase tracking-wider text-white transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {state === "busy" ? "Saving…" : "Save Branding"}
        </button>
        {state === "saved" && <p className="text-sm font-semibold text-emerald-600">{flash || "Saved — refresh the public site to see it live."}</p>}
        {state === "error" && <p className="text-sm font-semibold text-red-500">{flash || "Save failed — please try again."}</p>}
      </div>
    </div>
  );
}
