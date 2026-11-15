import Image from "next/image";
import Link from "next/link";
import { ExternalLink } from "@/components/ui/ExternalLink";
import { heroCopy } from "@/components/home/copy";

export function Hero() {
  return (
    <section className="relative isolate min-h-[100svh] overflow-hidden bg-ink text-white">
      <Image
        src="/hero-team.jpg"
        alt="Équipe et communauté AirTime Training à Bois-d'Arcy"
        fill
        priority
        sizes="100vw"
        className="hero-media object-cover object-[center_22%] sm:object-[center_28%]"
      />
      <div
        className="absolute inset-0"
        style={{
          background: [
            "linear-gradient(180deg, rgba(10, 10, 10, 0.5) 0%, transparent 26%, transparent 42%, rgba(10, 10, 10, 0.82) 72%, rgba(10, 10, 10, 0.94) 100%)",
            "linear-gradient(90deg, rgba(10, 10, 10, 0.45) 0%, transparent 70%)",
          ].join(", "),
        }}
        aria-hidden
      />

      <div className="relative mx-auto flex min-h-[100svh] max-w-6xl flex-col justify-end px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-20 sm:px-6 sm:pb-10 sm:pt-24 md:px-8 md:pb-14">
        <p className="animate-rise font-display text-xs uppercase tracking-[0.16em] text-white/70 sm:tracking-[0.28em]">
          {heroCopy.eyebrow}
        </p>

        <h1 className="animate-rise animate-rise-delay-1 mt-3 max-w-4xl font-display text-[clamp(2.35rem,11vw,5.75rem)] leading-[0.9] tracking-tight uppercase">
          <span className="block">{heroCopy.brand}</span>
          <span className="mt-1 block text-white/75">{heroCopy.product}</span>
        </h1>

        <p className="animate-rise animate-rise-delay-2 mt-4 max-w-xl text-[0.95rem] leading-relaxed text-white/80 sm:mt-5 sm:text-base md:text-lg">
          {heroCopy.support}
        </p>

        <div className="animate-rise animate-rise-delay-3 mt-6 flex w-full flex-col gap-3 sm:mt-7 sm:flex-row sm:items-center sm:gap-4">
          <Link
            href={heroCopy.primaryCta.href}
            className="inline-flex h-12 w-full items-center justify-center bg-white px-7 font-display text-xs uppercase tracking-[0.16em] text-ink transition-colors hover:bg-white/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:w-auto"
          >
            {heroCopy.primaryCta.label}
          </Link>
          <ExternalLink
            href={heroCopy.secondaryCta.href}
            className="inline-flex h-12 w-full items-center justify-center border border-white/35 px-7 font-display text-xs uppercase tracking-[0.16em] text-white transition-colors hover:border-white hover:bg-white/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:w-auto"
          >
            {heroCopy.secondaryCta.label}
          </ExternalLink>
        </div>
      </div>
    </section>
  );
}
