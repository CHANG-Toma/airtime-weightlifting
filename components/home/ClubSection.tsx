import { ExternalLink } from "@/components/ui/ExternalLink";
import { clubCopy } from "@/components/home/copy";
import { site } from "@/lib/site";

export function ClubSection() {
  return (
    <section id="club" className="scroll-mt-20 bg-navy text-white sm:scroll-mt-24">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:gap-12 sm:px-6 sm:py-24 md:grid-cols-[1.1fr_0.9fr] md:items-end md:gap-16 md:px-8 md:py-32">
        <div>
          <p className="font-display text-xs uppercase tracking-[0.16em] text-white/55 sm:tracking-[0.28em]">
            {clubCopy.eyebrow}
          </p>
          <h2 className="mt-3 font-display text-3xl uppercase leading-none tracking-tight sm:mt-4 sm:text-4xl md:text-5xl">
            {clubCopy.title}
          </h2>
          <p className="mt-5 max-w-xl text-[0.95rem] leading-relaxed text-white/75 sm:mt-6 sm:text-base md:text-lg">
            {clubCopy.description}
          </p>
        </div>

        <div className="border-t border-white/20 pt-8 md:border-t-0 md:border-l md:pl-12 md:pt-0">
          <p className="text-sm leading-relaxed text-white/65">{site.address}</p>
          <div className="mt-3 flex flex-col gap-2 text-sm text-white/65 sm:flex-row sm:flex-wrap sm:items-center sm:gap-0">
            <a
              href={`mailto:${site.contactEmail}`}
              className="inline-flex min-h-11 items-center transition-colors hover:text-white"
            >
              {site.contactEmail}
            </a>
            <span className="mx-2 hidden text-white/35 sm:inline">/</span>
            <a
              href="tel:+33618741588"
              className="inline-flex min-h-11 items-center transition-colors hover:text-white"
            >
              {site.phone}
            </a>
          </div>
          <ExternalLink
            href={clubCopy.cta.href}
            className="mt-8 inline-flex h-12 w-full items-center justify-center bg-white px-7 font-display text-xs uppercase tracking-[0.16em] text-navy transition-colors hover:bg-white/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:w-auto"
          >
            {clubCopy.cta.label}
          </ExternalLink>
        </div>
      </div>
    </section>
  );
}
