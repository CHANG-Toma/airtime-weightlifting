"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  adminAccountsNavItem,
  coachNavItems,
} from "@/components/dashboard/copy";

type CoachNavProps = {
  showAccountsNav?: boolean;
};

function resolveNavItems(showAccountsNav?: boolean) {
  if (!showAccountsNav) return coachNavItems;
  return [...coachNavItems, adminAccountsNavItem];
}

function isActive(pathname: string, href: string, match: "exact" | "prefix") {
  if (match === "exact") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavIcon({ kind }: { kind: string }) {
  const common = {
    viewBox: "0 0 24 24",
    className: "size-5 shrink-0",
    fill: "none" as const,
    stroke: "currentColor",
    strokeWidth: 1.8,
    "aria-hidden": true as const,
  };

  switch (kind) {
    case "home":
      return (
        <svg {...common}>
          <path d="M4.5 10.5 12 4.5l7.5 6V19a1.5 1.5 0 0 1-1.5 1.5h-3.5v-5h-5v5H6A1.5 1.5 0 0 1 4.5 19v-8.5Z" />
        </svg>
      );
    case "athletes":
      return (
        <svg {...common}>
          <path d="M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM15.5 11a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />
          <path d="M3.5 19.5c.6-3 2.9-4.5 5.5-4.5s4.9 1.5 5.5 4.5M14 15c1.8 0 3.5.8 4.5 2.5" />
        </svg>
      );
    case "training":
      return (
        <svg {...common}>
          <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
          <path d="M8 3.5V7M16 3.5V7M3.5 10h17" />
        </svg>
      );
    case "competitions":
      return (
        <svg {...common}>
          <path d="M8 4.5h8v3.5a4 4 0 0 1-8 0V4.5Z" />
          <path d="M8 6H5.5A2.5 2.5 0 0 0 8 8.5M16 6h2.5A2.5 2.5 0 0 1 16 8.5" />
          <path d="M12 12v3.5M9.5 19.5h5" />
        </svg>
      );
    case "accounts":
      return (
        <svg {...common}>
          <path d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4Z" />
          <path d="M4.5 19.5a7.5 7.5 0 0 1 15 0" />
          <path d="M18.5 8.5v6M21.5 11.5h-6" />
        </svg>
      );
    default:
      return null;
  }
}

const iconByHref: Record<string, string> = {
  "/dashboard/coach": "home",
  "/dashboard/coach/adherents": "athletes",
  "/dashboard/coach/entrainement": "training",
  "/dashboard/coach/competitions": "competitions",
  "/dashboard/coach/comptes": "accounts",
};

export function CoachSidebarNav({ showAccountsNav }: CoachNavProps) {
  const pathname = usePathname();
  const items = resolveNavItems(showAccountsNav);

  return (
    <nav aria-label="Navigation coach" className="flex flex-col gap-0.5">
      {items.map((item) => {
        const active = isActive(pathname, item.href, item.match);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`inline-flex h-11 items-center gap-3 truncate rounded-sm px-3 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy ${
              active
                ? "bg-navy text-white"
                : "text-ink hover:bg-background hover:text-navy"
            }`}
          >
            <NavIcon kind={iconByHref[item.href] ?? ""} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function CoachBottomNav({ showAccountsNav }: CoachNavProps) {
  const pathname = usePathname();
  const items = resolveNavItems(showAccountsNav);

  return (
    <nav
      aria-label="Navigation coach"
      suppressHydrationWarning
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 backdrop-blur-md md:hidden"
    >
      <ul className="mx-auto flex max-w-lg items-stretch justify-around px-1 pb-[max(0.35rem,env(safe-area-inset-bottom))] pt-1">
        {items.map((item) => {
          const active = isActive(pathname, item.href, item.match);
          return (
            <li key={item.href} className="min-w-0 flex-1">
              <Link
                href={item.href}
                className={`flex min-h-14 touch-manipulation flex-col items-center justify-center gap-0.5 px-1 text-xs font-medium tracking-wide transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy ${
                  active ? "text-navy" : "text-muted hover:text-ink"
                }`}
              >
                <NavIcon kind={iconByHref[item.href] ?? ""} />
                <span className="truncate">{item.label}</span>
                <span
                  className={`mt-0.5 h-0.5 w-5 rounded-full transition-opacity ${
                    active ? "bg-navy opacity-100" : "opacity-0"
                  }`}
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
