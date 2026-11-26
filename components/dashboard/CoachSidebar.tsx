"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { logoutDemo } from "@/app/actions/auth";
import { coachNavItems, dashboardCopy } from "@/components/dashboard/copy";
import { site } from "@/lib/site";

type CoachSidebarProps = {
  userName: string;
  roleLabel: string;
};

function isActive(pathname: string, href: string, match: "exact" | "prefix") {
  if (match === "exact") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavLinks({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <nav aria-label="Navigation coach" className="flex flex-col gap-0.5">
      {coachNavItems.map((item) => {
        const active = isActive(pathname, item.href, item.match);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`inline-flex h-11 items-center truncate rounded-sm px-3 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy ${
              active
                ? "bg-navy text-white"
                : "text-ink hover:bg-background hover:text-navy"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function CoachSidebar({ userName, roleLabel }: CoachSidebarProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const panelId = useId();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-border bg-surface px-4 md:hidden">
        <div className="min-w-0">
          <p className="font-display text-xs uppercase tracking-[0.14em] text-navy">
            {site.shortName}
          </p>
          <p className="truncate text-xs text-muted">
            {userName} / {roleLabel}
          </p>
        </div>
        <button
          type="button"
          className="inline-flex h-11 min-w-11 items-center justify-center border border-border px-3 text-sm font-medium text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? dashboardCopy.closeMenu : dashboardCopy.openMenu}
        </button>
      </header>

      {open ? (
        <button
          type="button"
          aria-label={dashboardCopy.closeMenu}
          className="fixed inset-0 z-40 bg-ink/40 md:hidden"
          onClick={() => setOpen(false)}
        />
      ) : null}

      <aside
        id={panelId}
        className={`fixed inset-y-0 left-0 z-50 flex w-56 max-w-[85vw] flex-col border-r border-border bg-surface transition-transform duration-200 ease-out md:w-52 md:max-w-none md:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="hidden shrink-0 border-b border-border px-4 py-4 md:block">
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
            {userName} / {roleLabel}
          </p>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-2 py-3">
          <div className="mb-3 border-b border-border px-2 pb-3 md:hidden">
            <p className="truncate font-display text-base uppercase tracking-tight text-ink">
              {dashboardCopy.coachTitle}
            </p>
            <p className="mt-0.5 truncate text-xs text-muted">
              {userName} / {roleLabel}
            </p>
          </div>
          <NavLinks pathname={pathname} onNavigate={() => setOpen(false)} />
        </div>

        <div className="shrink-0 space-y-1 border-t border-border p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
          <Link
            href="/"
            className="inline-flex h-10 w-full items-center truncate px-3 text-sm text-muted transition-colors hover:text-navy"
            onClick={() => setOpen(false)}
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
    </>
  );
}
