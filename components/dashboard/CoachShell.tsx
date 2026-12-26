import type { ReactNode } from "react";
import Link from "next/link";
import { logoutDemo } from "@/app/actions/auth";
import {
  CoachBottomNav,
  CoachSidebarNav,
} from "@/components/dashboard/CoachNav";
import { dashboardCopy } from "@/components/dashboard/copy";
import { site } from "@/lib/site";

type CoachShellProps = {
  userName: string;
  roleLabel: string;
  showAccountsNav?: boolean;
  children: ReactNode;
};

export function CoachShell({
  userName,
  roleLabel,
  showAccountsNav,
  children,
}: CoachShellProps) {
  const firstName = userName.split(" ")[0] ?? userName;

  return (
    <div className="relative flex min-h-dvh flex-1 flex-col bg-background md:pl-52">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-[radial-gradient(ellipse_at_top,_color-mix(in_srgb,var(--navy)_14%,transparent),_transparent_70%)]"
      />

      {/* suppressHydrationWarning: preview/extensions may inject layout styles on fixed chrome */}
      <aside
        suppressHydrationWarning
        className="fixed inset-y-0 left-0 z-40 hidden w-52 flex-col border-r border-border bg-surface md:flex"
      >
        <div className="shrink-0 border-b border-border px-4 py-4">
          <Link
            href="/"
            className="font-display text-xs uppercase tracking-[0.14em] text-navy"
          >
            {site.shortName}
          </Link>
          <p className="mt-2 truncate font-display text-base uppercase tracking-tight text-ink">
            {dashboardCopy.coachTitle}
          </p>
          <p className="mt-0.5 truncate text-xs text-muted">
            {firstName} / {roleLabel}
          </p>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-2 py-3">
          <CoachSidebarNav showAccountsNav={showAccountsNav} />
        </div>

        <div className="shrink-0 space-y-1 border-t border-border p-2">
          <Link
            href="/"
            className="inline-flex h-10 w-full items-center truncate px-3 text-sm text-muted transition-colors hover:text-navy"
          >
            {dashboardCopy.backHome}
          </Link>
          <form action={logoutDemo}>
            <button
              type="submit"
              className="inline-flex h-10 w-full items-center justify-center border border-border px-3 text-sm font-medium text-ink transition-colors hover:border-navy hover:text-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
            >
              {dashboardCopy.logout}
            </button>
          </form>
        </div>
      </aside>

      <header className="sticky top-0 z-30 border-b border-border/80 bg-surface/90 backdrop-blur-md md:hidden">
        <div className="mx-auto flex w-full max-w-lg items-center justify-between gap-3 px-4 py-3">
          <div className="min-w-0">
            <Link
              href="/"
              className="font-display text-xs uppercase tracking-[0.14em] text-navy"
            >
              {site.shortName}
            </Link>
            <p className="truncate text-sm text-muted">
              {firstName} / {roleLabel}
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

      <div className="relative mx-auto w-full max-w-lg flex-1 px-4 py-5 pb-[max(5.5rem,calc(4.5rem+env(safe-area-inset-bottom)))] sm:max-w-2xl sm:px-6 sm:py-7 md:max-w-4xl md:pb-8">
        {children}
      </div>

      <CoachBottomNav showAccountsNav={showAccountsNav} />
    </div>
  );
}
