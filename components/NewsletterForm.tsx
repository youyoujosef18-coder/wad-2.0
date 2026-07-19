"use client";

import { useState } from "react";
import { useTr } from "@/components/LocaleProvider";

export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const t = useTr();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    setState("busy");
    await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "newsletter", name: "Newsletter Subscriber", email, page: "footer" }),
    });
    setState("done");
  }

  if (state === "done") {
    return <p className="mt-4 text-sm font-medium text-accent lg:mt-0">{t("Subscribed — welcome aboard.")}</p>;
  }

  return (
    <form onSubmit={submit} className="mt-4 flex gap-2 lg:mt-0">
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="your@email.com"
        className="w-full rounded-full border border-white/15 bg-white/10 px-5 py-2.5 text-sm text-white placeholder-white/40 outline-none focus:border-accent lg:w-72"
      />
      <button
        disabled={state === "busy"}
        className="btn-liquid shrink-0 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-primary disabled:opacity-60"
      >
        {t("Subscribe")}
      </button>
    </form>
  );
}
