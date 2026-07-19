import Reveal from "@/components/Reveal";

export default function SectionHeading({
  eyebrow,
  title,
  text,
  dark = false,
  center = true,
}: {
  eyebrow?: string;
  title: string;
  text?: string;
  dark?: boolean;
  center?: boolean;
}) {
  return (
    <Reveal className={`${center ? "mx-auto text-center" : ""} max-w-3xl`}>
      {eyebrow && (
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-accent-deep">
          <span className={dark ? "text-accent" : ""}>{eyebrow}</span>
        </p>
      )}
      <h2 className={`mt-3 text-3xl font-bold leading-tight sm:text-4xl lg:text-[2.75rem] ${dark ? "text-white" : "text-primary"}`}>
        {title}
      </h2>
      {text && <p className={`mt-5 text-lg leading-relaxed ${dark ? "text-white/70" : "text-slate-600"}`}>{text}</p>}
    </Reveal>
  );
}
