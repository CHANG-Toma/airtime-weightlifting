import type { ReactNode } from "react";
import Link from "next/link";
import { logoutDemo } from "@/app/actions/auth";
import { dashboardCopy } from "@/components/dashboard/copy";
import { site } from "@/lib/site";

type DashboardShellProps = {
  title: string;
  userName: string;
  roleLabel: string;
  children: ReactNode;
};

export function DashboardShell({
  title,
  userName,
  roleLabel,
  children,
}: DashboardShellProps) {
  return (
    <div className="flex flex-1 flex-col bg-background">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="min-w-0">
            <Link
              href="/"
              className="font-display text-xs uppercase tracking-[0.16em] text-navy"
            >
              {site.shortName}
            </Link>
            <h1 className="mt-1 truncate font-display text-xl uppercase tracking-tight text-ink sm:text-2xl">
              {title}
            </h1>
            <p className="mt-1 text-sm text-muted">
              {userName} · {roleLabel}
            </p>
          </div>
          <form action={logoutDemo}>
            <button
              type="submit"
              className="inline-flex h-11 shrink-0 items-center justify-center border border-border px-4 font-display text-xs uppercase tracking-[0.12em] text-ink transition-colors hover:border-navy hover:text-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy"
            >
              {dashboardCopy.logout}
            </button>
          </form>
        </div>
      </header>

      <div className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <p className="mb-6 text-sm text-muted">{dashboardCopy.demoBanner}</p>
        {children}
      </div>
    </div>
  );
}
