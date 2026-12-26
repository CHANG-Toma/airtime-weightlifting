import Image from "next/image";
import Link from "next/link";
import { CoachLoginForm } from "@/components/auth/CoachLoginForm";
import { DemoLoginButtons } from "@/components/auth/DemoLoginButtons";
import { espaceCopy } from "@/components/auth/copy";
import { isDemoLoginEnabled } from "@/lib/auth/demo";
import { site } from "@/lib/site";

export function EspaceLogin() {
  return (
    <section className="relative isolate flex flex-1 flex-col lg:grid lg:min-h-[calc(100svh-5rem)] lg:grid-cols-2">
      <aside className="relative min-h-[30svh] overflow-hidden bg-navy px-4 py-10 text-white sm:min-h-[36svh] sm:px-6 sm:py-14 md:px-10 lg:min-h-full lg:px-14 lg:py-20">
        <Image
          src="/hero-team.jpg"
          alt=""
          fill
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover object-[center_22%] sm:object-[center_28%]"
          priority
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(10,10,10,0.55) 0%, rgba(26,43,74,0.72) 45%, rgba(10,10,10,0.88) 100%)",
          }}
          aria-hidden
        />

        <Link
          href="/"
          aria-label={espaceCopy.backHomeLabel}
          className="absolute top-[max(0.75rem,env(safe-area-inset-top))] left-3 z-10 inline-flex items-center gap-2 font-display text-xs uppercase tracking-[0.14em] text-white/90 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:top-5 sm:left-5 md:top-6 md:left-6"
        >
          <span
            className="inline-flex h-11 w-11 items-center justify-center border border-white/40"
            aria-hidden
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path
                d="M10 3L5 8l5 5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="square"
              />
            </svg>
          </span>
          <span className="hidden sm:inline">{espaceCopy.backHomeLabel}</span>
        </Link>

        <div className="relative flex h-full max-w-lg flex-col justify-end pt-12">
          <p className="animate-rise font-display text-xs uppercase tracking-[0.16em] text-white/60 sm:tracking-[0.28em]">
            {site.shortName} Weightlifting
          </p>
          <h1 className="animate-rise animate-rise-delay-1 mt-3 font-display text-4xl uppercase leading-none tracking-tight sm:mt-4 sm:text-5xl md:text-6xl">
            {espaceCopy.title}
          </h1>
          <p className="animate-rise animate-rise-delay-2 mt-4 max-w-md text-[0.95rem] leading-relaxed text-white/80 sm:mt-6 sm:text-base md:text-lg">
            {espaceCopy.support}
          </p>
        </div>
      </aside>

      <div className="flex flex-1 items-start bg-background px-4 py-8 sm:items-center sm:px-6 sm:py-14 md:px-10 lg:px-14 lg:py-20">
        <div className="mx-auto w-full max-w-md pb-[max(1rem,env(safe-area-inset-bottom))]">
          <p className="animate-rise font-display text-xs uppercase tracking-[0.16em] text-navy sm:tracking-[0.28em]">
            Connexion
          </p>
          <h2 className="animate-rise animate-rise-delay-1 mt-2 font-display text-2xl uppercase tracking-tight text-ink sm:mt-3 sm:text-3xl md:text-4xl">
            Club
          </h2>

          <div className="mt-8 sm:mt-10">
            {isDemoLoginEnabled() ? <DemoLoginButtons /> : <CoachLoginForm />}
          </div>
        </div>
      </div>
    </section>
  );
}
