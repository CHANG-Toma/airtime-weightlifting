import type { ReactNode } from "react";
import Link from "next/link";
import { logoutDemo } from "@/app/actions/auth";
import { dashboardCopy } from "@/components/dashboard/copy";
import { site } from "@/lib/site";

type AdherentShellProps = {
  userName: string;
  children: ReactNode;
};

export function AdherentShell({ userName, children }: AdherentShellProps) {
  const firstName = userName.split(" ")[0] ?? userName;

  return (
    <div className="relative flex min-h-dvh flex-1 flex-col bg-background">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-[radial-gradient(ellipse_at_top,_color-mix(in_srgb,var(--navy)_18%,transparent),_transparent_70%)]"
      />

      <header className="sticky top-0 z-20 border-b border-border/80 bg-surface/90 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-lg items-center justify-between gap-3 px-4 py-3 sm:max-w-2xl sm:px-6">
          <div className="min-w-0">
            <Link
              href="/"
              className="font-display text-xs uppercase tracking-[0.14em] text-navy"
            >
              {site.shortName}
            </Link>
            <p className="truncate text-sm text-muted">
              {dashboardCopy.adherent.greeting} {firstName}
            </p>
          </div>
          <form action={logoutDemo}>
            <button
              type="submit"
              className="inline-flex h-11 shrink-0 items-center justify-center border border-border px-3 text-sm font-medium text-ink transition-colors hover:border-navy hover:text-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
            >
              {dashboardCopy.logout}
            </button>
          </form>
        </div>
      </header>

      <div className="relative mx-auto w-full max-w-lg flex-1 px-4 py-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:max-w-2xl sm:px-6 sm:py-7">
        {children}
      </div>
    </div>
  );
}
