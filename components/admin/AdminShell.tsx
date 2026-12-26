import type { ReactNode } from "react";
import Link from "next/link";
import { logoutDemo } from "@/app/actions/auth";
import { adminCopy } from "@/components/admin/copy";
import { site } from "@/lib/site";

type AdminShellProps = {
  userName: string;
  children: ReactNode;
};

export function AdminShell({ userName, children }: AdminShellProps) {
  const firstName = userName.split(" ")[0] ?? userName;

  return (
    <div className="relative flex min-h-dvh flex-1 flex-col bg-background">
      <header className="border-b border-border bg-surface px-4 py-4">
        <Link
          href="/"
          className="font-display text-xs uppercase tracking-[0.14em] text-navy"
        >
          {site.shortName}
        </Link>
        <p className="mt-2 font-display text-base uppercase tracking-tight text-ink">
          {adminCopy.title}
        </p>
        <p className="mt-0.5 text-xs text-muted">{firstName}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link
            href="/"
            className="inline-flex h-10 items-center rounded-2xl border border-border px-4 text-sm text-muted transition-colors hover:text-navy"
          >
            {adminCopy.backHome}
          </Link>
          <form action={logoutDemo}>
            <button
              type="submit"
              className="inline-flex h-10 items-center justify-center rounded-2xl border border-border px-4 text-sm font-medium text-ink transition-colors hover:border-navy hover:text-navy"
            >
              {adminCopy.logout}
            </button>
          </form>
        </div>
      </header>
      <div className="mx-auto w-full max-w-md flex-1 px-4 py-8">{children}</div>
    </div>
  );
}