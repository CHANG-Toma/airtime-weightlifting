"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { adherentNavItems } from "@/components/dashboard/copy";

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
    case "session":
      return (
        <svg {...common}>
          <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
          <path d="M8 3.5V7M16 3.5V7M3.5 10h17" />
        </svg>
      );
    case "max":
      return (
        <svg {...common}>
          <path d="M4 18V9l4 3 4-7 4 5 4-3v11H4Z" />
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
    case "ffhm":
      return (
        <svg {...common}>
          <path d="M7 4.5h10A1.5 1.5 0 0 1 18.5 6v13.5L12 16 5.5 19.5V6A1.5 1.5 0 0 1 7 4.5Z" />
        </svg>
      );
    default:
      return null;
  }
}

const iconByHref: Record<string, string> = {
  "/dashboard/adherent": "session",
  "/dashboard/adherent/max": "max",
  "/dashboard/adherent/competitions": "competitions",
  "/dashboard/adherent/ffhm": "ffhm",
};

export function AdherentSidebarNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Navigation adhérent" className="flex flex-col gap-0.5">
      {adherentNavItems.map((item) => {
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

export function AdherentBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navigation adhérent"
      suppressHydrationWarning
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 backdrop-blur-md md:hidden"
    >
      <ul className="mx-auto flex max-w-lg items-stretch justify-around px-1 pb-[max(0.35rem,env(safe-area-inset-bottom))] pt-1">
        {adherentNavItems.map((item) => {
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
