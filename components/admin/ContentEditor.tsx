"use client";

import { useMemo, useState } from "react";

export default function ContentEditor({ section, initialData }: { section: string; initialData: any }) {
  const [text, setText] = useState(() => JSON.stringify(initialData, null, 2));
  const [state, setState] = useState<"idle" | "busy" | "saved" | "error">("idle");
  const [serverError, setServerError] = useState("");

  const parseError = useMemo(() => {
    try {
      JSON.parse(text);
      return null;
    } catch (e: any) {
      return e.message as string;
    }
  }, [text]);

  async function save() {
    if (parseError) return;
    setState("busy");
    setServerError("");
    const res = await fetch(`/api/content/${section}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: text,
    });
    if (res.ok) {
      setState("saved");
    } else {
      setState("error");
      setServerError((await res.json().catch(() => ({})))?.error || "Save failed.");
    }
  }

  function format() {
    if (parseError) return;
    setText(JSON.stringify(JSON.parse(text), null, 2));
  }

  return (
    <div>
      <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
          <p className={`text-xs font-semibold ${parseError ? "text-red-500" : "text-emerald-600"}`}>
            {parseError ? `Invalid JSON — ${parseError.slice(0, 80)}` : "Valid JSON ✓"}
          </p>
          <button onClick={format} disabled={!!parseError} className="text-xs font-semibold text-accent-deep hover:underline disabled:opacity-40">
            Format
          </button>
        </div>
        <textarea
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setState("idle");
          }}
          spellCheck={false}
          className="h-[62vh] w-full resize-y bg-slate-900 p-5 font-mono text-[13px] leading-relaxed text-slate-100 outline-none"
        />
      </div>

      <div className="sticky bottom-4 mt-4 flex items-center gap-4 rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-lg backdrop-blur">
        <button
          onClick={save}
          disabled={!!parseError || state === "busy"}
          className="rounded-xl bg-primary px-8 py-3 font-heading text-sm font-bold uppercase tracking-wider text-white transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {state === "busy" ? "Publishing…" : "Save & Publish"}
        </button>
        {state === "saved" && <p className="text-sm font-semibold text-emerald-600">Published — live on the site now.</p>}
        {state === "error" && <p className="text-sm font-semibold text-red-500">{serverError}</p>}
        <p className="ml-auto hidden text-xs text-slate-400 sm:block">Tip: copy the JSON elsewhere before large edits.</p>
      </div>
    </div>
  );
}
