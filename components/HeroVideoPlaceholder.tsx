"use client";

import { useEffect, useRef } from "react";

/**
 * Full-screen cinematic hero background.
 *
 * When an MP4 is uploaded from the admin panel (Branding → Hero Video),
 * `videoUrl` is set and the real video renders with autoplay / muted / loop /
 * cover + dark overlay. Until then, an animated placeholder — particles and
 * water ripples on canvas over the brand gradient — fills the slot and
 * clearly marks where the video will appear.
 */
export default function HeroVideoPlaceholder({ videoUrl, posterUrl }: { videoUrl?: string; posterUrl?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (videoUrl) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    let raf = 0;
    let w = 0;
    let h = 0;

    const resize = () => {
      w = canvas.width = canvas.offsetWidth * devicePixelRatio;
      h = canvas.height = canvas.offsetHeight * devicePixelRatio;
    };
    resize();
    window.addEventListener("resize", resize);

    const P = 70;
    const particles = Array.from({ length: P }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 1 + Math.random() * 2.5,
      vy: 0.0003 + Math.random() * 0.0009,
      vx: (Math.random() - 0.5) * 0.0003,
      a: 0.15 + Math.random() * 0.4,
    }));
    const ripples: { x: number; y: number; r: number; a: number }[] = [];
    let tick = 0;

    const draw = () => {
      tick++;
      ctx.clearRect(0, 0, w, h);

      // rising water particles
      for (const p of particles) {
        p.y -= p.vy;
        p.x += p.vx;
        if (p.y < -0.05) { p.y = 1.05; p.x = Math.random(); }
        ctx.beginPath();
        ctx.arc(p.x * w, p.y * h, p.r * devicePixelRatio, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(148, 222, 245, ${p.a})`;
        ctx.fill();
      }

      // spawn ripples
      if (tick % 90 === 0) {
        ripples.push({ x: Math.random() * w, y: h * (0.55 + Math.random() * 0.4), r: 0, a: 0.5 });
      }
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.r += 1.4 * devicePixelRatio;
        r.a *= 0.985;
        if (r.a < 0.01) { ripples.splice(i, 1); continue; }
        ctx.beginPath();
        ctx.ellipse(r.x, r.y, r.r, r.r * 0.32, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(103, 232, 249, ${r.a})`;
        ctx.lineWidth = 1.2 * devicePixelRatio;
        ctx.stroke();
      }

      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [videoUrl]);

  return (
    <div className="absolute inset-0 overflow-hidden">
      {videoUrl ? (
        <video
          className="h-full w-full object-cover"
          src={videoUrl}
          poster={posterUrl || undefined}
          autoPlay
          muted
          loop
          playsInline
        />
      ) : (
        <div className="relative h-full w-full bg-gradient-to-br from-[color:var(--brand-primary)] via-[color:var(--brand-primary-light)] to-[#06304a]">
          <div className="grid-texture absolute inset-0" />
          <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
          {/* Admin hint chip — visible only until a video is uploaded */}
          <div className="absolute bottom-6 right-6 hidden items-center gap-2 rounded-full border border-white/15 bg-black/30 px-4 py-2 text-xs text-white/60 backdrop-blur md:flex">
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current"><path d="M8 5v14l11-7L8 5Z" /></svg>
            Hero video slot — upload an MP4 from Admin → Branding
          </div>
        </div>
      )}
      {/* dark overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-[color:var(--brand-primary)]/70 via-[color:var(--brand-primary)]/50 to-[color:var(--brand-primary)]/90" />
    </div>
  );
}
