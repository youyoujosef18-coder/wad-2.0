import Reveal from "@/components/Reveal";

export default function PageHero({ eyebrow, title, text }: { eyebrow?: string; title: string; text?: string }) {
  return (
    <section className="relative overflow-hidden bg-primary pb-20 pt-36 lg:pb-28 lg:pt-44">
      <div className="grid-texture absolute inset-0" />
      <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-accent/10 blur-3xl" />
      <div className="absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-accent-deep/15 blur-3xl" />
      <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
        <Reveal>
          {eyebrow && <p className="text-xs font-bold uppercase tracking-[0.3em] text-accent">{eyebrow}</p>}
          <h1 className="mt-4 max-w-3xl text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">{title}</h1>
          {text && <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/70">{text}</p>}
        </Reveal>
      </div>
    </section>
  );
}
