"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { ExternalLink } from "@/components/ui/ExternalLink";
import { navLinks } from "@/content/site";

type MobileNavProps = {
  variant?: "dark" | "light";
};

export function MobileNav({ variant = "dark" }: MobileNavProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const isLight = variant === "light";

  useEffect(() => {
    if (!open) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const buttonClass = isLight
    ? "inline-flex h-11 w-11 shrink-0 items-center justify-center border border-border text-ink md:hidden"
    : "inline-flex h-11 w-11 shrink-0 items-center justify-center border border-white/40 text-white md:hidden";

  const panelClass = isLight
    ? "fixed inset-x-0 top-16 z-40 border-b border-border bg-surface px-4 py-2 sm:top-20 md:hidden"
    : "fixed inset-x-0 top-16 z-40 border-b border-white/15 bg-ink/95 px-4 py-2 backdrop-blur-sm sm:top-20 md:hidden";

  const linkClass = isLight
    ? "flex min-h-12 items-center font-display text-sm uppercase tracking-[0.12em] text-ink"
    : "flex min-h-12 items-center font-display text-sm uppercase tracking-[0.12em] text-white";

  return (
    <>
      <button
        type="button"
        className={buttonClass}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
        onClick={() => setOpen((value) => !value)}
      >
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
          {open ? (
            <path d="M4 4l10 10M14 4L4 14" stroke="currentColor" strokeWidth="1.5" />
          ) : (
            <path d="M3 5h12M3 9h12M3 13h12" stroke="currentColor" strokeWidth="1.5" />
          )}
        </svg>
      </button>

      {open ? (
        <>
          <button
            type="button"
            className="fixed inset-0 z-30 bg-black/45 md:hidden"
            aria-label="Fermer le menu"
            onClick={() => setOpen(false)}
          />
          <nav id={panelId} aria-label="Navigation mobile" className={panelClass}>
            <ul className="mx-auto flex max-w-6xl flex-col">
              {navLinks.map((link) => (
                <li
                  key={link.href}
                  className={`border-b last:border-b-0 ${
                    isLight ? "border-border" : "border-white/10"
                  }`}
                >
                  {"external" in link && link.external ? (
                    <ExternalLink
                      href={link.href}
                      className={linkClass}
                      onClick={() => setOpen(false)}
                    >
                      {link.label}
                    </ExternalLink>
                  ) : (
                    <Link
                      href={link.href}
                      className={linkClass}
                      onClick={() => setOpen(false)}
                    >
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        </>
      ) : null}
    </>
  );
}
