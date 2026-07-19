"use client";

import { useEffect, useRef, useState } from "react";

interface MediaFile {
  name: string;
  url: string;
  size: number;
  modified: string;
}

function formatSize(bytes: number) {
  if (bytes > 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export default function MediaLibrary() {
  const [files, setFiles] = useState<MediaFile[]>([]);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  async function refresh() {
    const res = await fetch("/api/media");
    if (res.ok) setFiles(await res.json());
  }
  useEffect(() => {
    refresh();
  }, []);

  async function upload(fileList: FileList | null) {
    if (!fileList?.length) return;
    setBusy(true);
    setError("");
    for (const file of Array.from(fileList)) {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/media", { method: "POST", body: fd });
      if (!res.ok) setError((await res.json().catch(() => ({})))?.error || "Upload failed.");
    }
    await refresh();
    setBusy(false);
    if (inputRef.current) inputRef.current.value = "";
  }

  async function remove(name: string) {
    if (!confirm(`Delete ${name}? Any page using it will lose the file.`)) return;
    await fetch("/api/media", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    refresh();
  }

  function copy(url: string) {
    navigator.clipboard.writeText(url);
    setCopied(url);
    setTimeout(() => setCopied(""), 1500);
  }

  const filtered = files.filter((f) => !query || f.name.toLowerCase().includes(query.toLowerCase()));
  const isImage = (n: string) => /\.(jpe?g|png|webp|gif|svg)$/i.test(n);
  const isVideo = (n: string) => /\.(mp4|webm)$/i.test(n);

  return (
    <div>
      {/* upload zone */}
      <label
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          upload(e.dataTransfer.files);
        }}
        className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-white py-12 transition-colors hover:border-accent-deep"
      >
        <svg viewBox="0 0 24 24" className="h-10 w-10 stroke-slate-300" fill="none" strokeWidth="1.5">
          <path d="M12 16V4m0 0 4 4m-4-4-4 4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <p className="mt-3 text-sm font-semibold text-slate-600">{busy ? "Uploading…" : "Drop files here or click to upload"}</p>
        <p className="mt-1 text-xs text-slate-400">Images, MP4 video, PDF — up to 100 MB</p>
        <input ref={inputRef} type="file" multiple className="hidden" onChange={(e) => upload(e.target.files)} />
      </label>
      {error && <p className="mt-3 text-sm font-medium text-red-500">{error}</p>}

      <div className="mt-8 flex items-center justify-between gap-4">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search files…"
          className="w-64 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-accent-deep"
        />
        <p className="text-xs text-slate-400">{filtered.length} file{filtered.length === 1 ? "" : "s"}</p>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {filtered.map((f) => (
          <div key={f.name} className="group overflow-hidden rounded-2xl bg-white shadow-sm">
            <div className="relative aspect-square bg-slate-100">
              {isImage(f.name) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={f.url} alt={f.name} className="h-full w-full object-cover" />
              ) : isVideo(f.name) ? (
                <video src={f.url} className="h-full w-full object-cover" muted />
              ) : (
                <div className="grid h-full w-full place-items-center">
                  <span className="rounded-lg bg-slate-200 px-3 py-1.5 font-mono text-xs font-bold uppercase text-slate-500">
                    {f.name.split(".").pop()}
                  </span>
                </div>
              )}
              <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                <button onClick={() => copy(f.url)} className="rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-slate-800 hover:bg-accent">
                  {copied === f.url ? "Copied!" : "Copy URL"}
                </button>
                <button onClick={() => remove(f.name)} className="rounded-full bg-red-500 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-red-600">
                  Delete
                </button>
              </div>
            </div>
            <div className="px-3.5 py-3">
              <p className="truncate text-xs font-semibold text-slate-700">{f.name}</p>
              <p className="mt-0.5 text-[10px] text-slate-400">{formatSize(f.size)} · {new Date(f.modified).toLocaleDateString()}</p>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <p className="col-span-full py-12 text-center text-sm text-slate-400">No files yet — upload your logo, hero video and project photos.</p>
        )}
      </div>
    </div>
  );
}
