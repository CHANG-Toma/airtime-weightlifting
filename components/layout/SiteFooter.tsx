import Image from "next/image";
import { ExternalLink } from "@/components/ui/ExternalLink";
import { site } from "@/content/site";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-surface pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:gap-8 sm:px-6 sm:py-12 md:flex-row md:items-center md:justify-between md:px-8">
        <div className="flex items-center gap-3">
          <Image
            src="/airtime-logo.png"
            alt=""
            width={64}
            height={44}
            className="h-8 w-auto sm:h-9"
          />
          <div>
            <p className="font-display text-xs uppercase tracking-[0.14em] text-ink sm:text-sm sm:tracking-[0.18em]">
              {site.name}
            </p>
            <p className="mt-1 text-xs text-muted">© 2026, box AirTime Training</p>
          </div>
        </div>

        <div className="flex flex-col gap-1 sm:flex-row sm:flex-wrap sm:gap-6">
          <ExternalLink
            href={site.boxUrl}
            className="inline-flex min-h-11 items-center text-sm text-muted transition-colors hover:text-ink"
          >
            airtime-training.fr
          </ExternalLink>
          <ExternalLink
            href={site.instagram}
            className="inline-flex min-h-11 items-center text-sm text-muted transition-colors hover:text-ink"
          >
            Instagram
          </ExternalLink>
          <a
            href={`mailto:${site.contactEmail}`}
            className="inline-flex min-h-11 items-center text-sm text-muted transition-colors hover:text-ink"
          >
            Contact
          </a>
        </div>
      </div>
    </footer>
  );
}
