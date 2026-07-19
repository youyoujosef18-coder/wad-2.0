import Counter from "@/components/Counter";
import Reveal from "@/components/Reveal";

export default function StatsBand({ stats }: { stats: { label: string; value: number; suffix?: string }[] }) {
  return (
    <section className="relative overflow-hidden bg-primary py-16 lg:py-20">
      <div className="grid-texture absolute inset-0" />
      <div className="relative mx-auto grid max-w-7xl grid-cols-2 gap-8 px-5 sm:grid-cols-3 lg:grid-cols-5 lg:px-8">
        {stats.map((s, i) => (
          <Reveal key={s.label} delay={i * 0.08} className="text-center">
            <p className="font-heading text-4xl font-bold text-accent lg:text-5xl">
              <Counter value={s.value} suffix={s.suffix} />
            </p>
            <p className="mt-2 text-sm font-medium uppercase tracking-wider text-white/60">{s.label}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
