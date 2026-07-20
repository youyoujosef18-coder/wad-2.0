"use client";

import { useEffect, useRef } from "react";

/**
 * Site-wide video background.
 *
 * Mounted once in the (site) layout — Next.js App Router keeps the layout
 * mounted across client-side navigations, so the <video> element survives
 * page changes: playback CONTINUES from wherever it was instead of
 * restarting on every page. Autoplay / muted / loop / cover, with a dark
 * brand overlay for text legibility. Sections that should reveal it
 * (heroes, dark bands) become translucent via CSS when data-video-bg is set
 * on <html>; solid white sections simply cover it.
 */
export default function GlobalVideoBackground({ src, poster }: { src: string; poster?: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const tryPlay = () => {
      if (document.hidden) return;
      v.play().catch(() => {
        /* autoplay may be blocked until first interaction — handled below */
      });
    };
    // Keep the loop alive: resume if the browser pauses it (tab switches,
    // power saving, autoplay policies) and retry on first user interaction.
    const onVisibility = () => tryPlay();
    const onPause = () => tryPlay();
    tryPlay();
    v.addEventListener("pause", onPause);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pointerdown", tryPlay, { passive: true });
    window.addEventListener("keydown", tryPlay);
    return () => {
      v.removeEventListener("pause", onPause);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointerdown", tryPlay);
      window.removeEventListener("keydown", tryPlay);
    };
  }, []);

  return (
    // `contain: strict` + translateZ isolate the video onto its own compositor
    // layer, so scrolling content above it never triggers a repaint of the video.
    <div
      className="fixed inset-0 z-0"
      aria-hidden="true"
      style={{ contain: "strict", transform: "translateZ(0)" }}
    >
      <video
        ref={ref}
        className="h-full w-full object-cover"
        style={{ transform: "translateZ(0)", backfaceVisibility: "hidden" }}
        src={src}
        poster={poster || undefined}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
      />
      {/* dark overlay keeps hero text legible everywhere the video shows */}
      <div className="absolute inset-0 bg-gradient-to-b from-[color:var(--brand-primary)]/70 via-[color:var(--brand-primary)]/55 to-[color:var(--brand-primary)]/80" />
    </div>
  );
}
