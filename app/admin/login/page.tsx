"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion } from "framer-motion";

export default function AdminLoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const fd = new FormData(e.currentTarget);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: fd.get("username"), password: fd.get("password") }),
    });
    if (res.ok) {
      router.push("/admin");
      router.refresh();
    } else {
      setError("Invalid username or password.");
      setBusy(false);
    }
  }

  return (
    <div data-admin-root dir="ltr" lang="en" className="relative flex min-h-screen items-center justify-center overflow-hidden bg-primary px-5">
      <div className="grid-texture absolute inset-0" />
      <div className="absolute -left-32 top-0 h-96 w-96 rounded-full bg-accent/10 blur-3xl" />
      <div className="absolute -bottom-32 -right-20 h-96 w-96 rounded-full bg-accent-deep/15 blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="glass relative w-full max-w-md rounded-[2rem] p-10"
      >
        <div className="text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-accent/15 ring-1 ring-accent/40">
            <svg viewBox="0 0 24 24" className="h-7 w-7 fill-accent">
              <path d="M12 2.5c3.5 4.5 6.5 8 6.5 11.5a6.5 6.5 0 1 1-13 0C5.5 10.5 8.5 7 12 2.5Z" />
            </svg>
          </span>
          <h1 className="mt-5 font-heading text-2xl font-bold text-white">Admin Dashboard</h1>
          <p className="mt-2 text-sm text-white/50">Sign in to manage your website</p>
        </div>

        <form onSubmit={submit} className="mt-8 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-white/50">Username</label>
            <input
              name="username"
              required
              autoComplete="username"
              className="w-full rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm text-white outline-none focus:border-accent"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-white/50">Password</label>
            <input
              name="password"
              type="password"
              required
              autoComplete="current-password"
              className="w-full rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm text-white outline-none focus:border-accent"
            />
          </div>
          {error && <p className="text-sm font-medium text-red-400">{error}</p>}
          <button
            disabled={busy}
            className="btn-liquid w-full rounded-xl bg-accent py-3.5 font-heading text-sm font-bold uppercase tracking-wider text-primary disabled:opacity-60"
          >
            {busy ? "Signing in…" : "Sign In"}
          </button>
        </form>
        <p className="mt-6 text-center text-xs text-white/30">Demo credentials: admin / admin123</p>
      </motion.div>
    </div>
  );
}
