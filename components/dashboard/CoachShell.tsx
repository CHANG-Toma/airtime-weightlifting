import type { ReactNode } from "react";
import { CoachSidebar } from "@/components/dashboard/CoachSidebar";
import { dashboardCopy } from "@/components/dashboard/copy";

type CoachShellProps = {
  title: string;
  support?: string;
  userName: string;
  roleLabel: string;
  children: ReactNode;
  /** Contenu bord à bord, sans bandeau titre (ex. fiche athlète). */
  immersive?: boolean;
};

export function CoachShell({
  title,
  support,
  userName,
  roleLabel,
  children,
  immersive = false,
}: CoachShellProps) {
  return (
    <div className="min-h-dvh bg-background md:pl-52">
      <CoachSidebar userName={userName} roleLabel={roleLabel} />

      <div className="flex min-h-dvh min-w-0 flex-col">
        {immersive ? (
          <h1 className="sr-only">{title}</h1>
        ) : (
          <header className="sticky top-0 z-20 border-b border-border bg-surface px-4 py-4 sm:px-6">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <h1 className="font-display text-xl uppercase tracking-tight text-ink sm:text-2xl">
                  {title}
                </h1>
                {support ? (
                  <p className="mt-1 max-w-xl text-sm leading-snug text-muted">
                    {support}
                  </p>
                ) : null}
              </div>
              <p className="shrink-0 rounded-sm bg-background px-2 py-1 text-xs text-muted">
                {dashboardCopy.demoBanner}
              </p>
            </div>
          </header>
        )}

        <div
          className={
            immersive
              ? "flex min-h-0 flex-1 flex-col"
              : "mx-auto w-full max-w-5xl flex-1 px-4 py-5 sm:px-6 sm:py-6"
          }
        >
          {children}
        </div>
      </div>
    </div>
  );
}
