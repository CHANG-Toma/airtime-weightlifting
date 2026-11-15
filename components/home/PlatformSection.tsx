import { platformCopy, platformPillars } from "@/components/home/copy";

export function PlatformSection() {
  return (
    <section id="plateforme" className="scroll-mt-20 bg-background py-16 sm:scroll-mt-24 sm:py-24 md:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 md:px-8">
        <div className="max-w-2xl">
          <p className="font-display text-xs uppercase tracking-[0.16em] text-navy sm:tracking-[0.28em]">
            {platformCopy.eyebrow}
          </p>
          <h2 className="mt-3 font-display text-3xl uppercase leading-none tracking-tight text-ink sm:mt-4 sm:text-4xl md:text-5xl">
            {platformCopy.title}
          </h2>
          <p className="mt-5 text-[0.95rem] leading-relaxed text-muted sm:mt-6 sm:text-base md:text-lg">
            {platformCopy.intro}
          </p>
        </div>

        <ol className="mt-10 divide-y divide-border border-y border-border sm:mt-16">
          {platformPillars.map((pillar, index) => (
            <li
              key={pillar.title}
              className="grid gap-2 py-6 sm:gap-4 sm:py-8 md:grid-cols-[5rem_1fr_1.4fr] md:items-baseline md:gap-10"
            >
              <span className="font-display text-sm tracking-[0.16em] text-navy">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="font-display text-xl uppercase tracking-tight text-ink sm:text-2xl md:text-3xl">
                {pillar.title}
              </h3>
              <p className="text-[0.95rem] leading-relaxed text-muted sm:text-base">
                {pillar.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
