import Image from "next/image";
import Link from "next/link";
import { MobileNav } from "@/components/layout/MobileNav";
import { ExternalLink } from "@/components/ui/ExternalLink";
import { espaceNav, navLinks, site } from "@/content/site";

type SiteHeaderProps = {
  variant?: "dark" | "light";
};

export function SiteHeader({ variant = "dark" }: SiteHeaderProps) {
  const isLight = variant === "light";

  const shellClass = isLight
    ? "relative z-30 border-b border-border bg-surface text-ink"
    : "absolute inset-x-0 top-0 z-30 text-white";

  const linkClass = isLight
    ? "nav-link font-display text-xs uppercase tracking-[0.16em] text-ink/70 transition-colors hover:text-ink"
    : "nav-link font-display text-xs uppercase tracking-[0.16em] text-white/85 transition-colors hover:text-white";

  const brandFocus = isLight
    ? "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy"
    : "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";

  const logoClass = isLight
    ? "h-9 w-auto sm:h-11 transition-transform duration-500 group-hover:scale-[1.03]"
    : "h-9 w-auto sm:h-11 brightness-0 invert transition-transform duration-500 group-hover:scale-[1.03]";

  const ctaClass = isLight
    ? "inline-flex h-11 shrink-0 items-center justify-center whitespace-nowrap border border-navy bg-navy px-3.5 font-display text-xs uppercase tracking-[0.12em] text-white transition-colors hover:bg-navy-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy sm:px-4 sm:tracking-[0.16em]"
    : "inline-flex h-11 shrink-0 items-center justify-center whitespace-nowrap border border-white/80 bg-white px-3.5 font-display text-xs uppercase tracking-[0.12em] text-ink transition-colors hover:bg-white/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:px-4 sm:tracking-[0.16em]";

  return (
    <header className={shellClass}>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:h-20 sm:px-6 md:px-8">
        <Link
          href="/"
          className={`group flex min-w-0 shrink items-center gap-2 sm:gap-3 ${brandFocus}`}
          aria-label={`${site.name}, accueil`}
        >
          <Image
            src="/airtime-logo.png"
            alt=""
            width={96}
            height={66}
            className={logoClass}
            priority
          />
          <span
            className={`hidden truncate font-display text-sm uppercase tracking-[0.18em] sm:inline ${
              isLight ? "text-ink" : ""
            }`}
          >
            Weightlifting
          </span>
        </Link>

        <div className="flex items-center gap-2 sm:gap-3 md:gap-8">
          <nav aria-label="Navigation principale" className="hidden items-center gap-8 md:flex">
            {navLinks.map((link) =>
              "external" in link && link.external ? (
                <ExternalLink key={link.href} href={link.href} className={linkClass}>
                  {link.label}
                </ExternalLink>
              ) : (
                <Link key={link.href} href={link.href} className={linkClass}>
                  {link.label}
                </Link>
              ),
            )}
          </nav>

          <Link href={espaceNav.href} className={ctaClass}>
            <span className="sm:hidden">{espaceNav.shortLabel}</span>
            <span className="hidden sm:inline">{espaceNav.label}</span>
          </Link>

          <MobileNav variant={variant} />
        </div>
      </div>
    </header>
  );
}
