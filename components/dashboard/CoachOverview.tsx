import Link from "next/link";
import { dashboardCopy } from "@/components/dashboard/copy";

const links = [
  {
    href: "/dashboard/coach/adherents",
    label: dashboardCopy.nav.athletes,
    hint: dashboardCopy.overview.linkAthletesHint,
  },
  {
    href: "/dashboard/coach/entrainement",
    label: dashboardCopy.nav.training,
    hint: dashboardCopy.overview.linkTrainingHint,
  },
  { 
    href: "/dashboard/coach/competitions",
    label: dashboardCopy.nav.competitions,
    hint: dashboardCopy.overview.linkCompetitionsHint,
  },
] as const;

export function CoachOverview({ userName }: { userName: string }) {
  const firstName = (userName ?? "").split(" ")[0] || userName || "Coach";

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-6">
      <section>
        <p className="font-display text-xs uppercase tracking-[0.14em] text-navy">
          {dashboardCopy.overview.greeting}
        </p>
        <h2 className="mt-1 font-display text-3xl uppercase tracking-tight text-ink">
          {firstName}
        </h2>
        <p className="mt-2 text-sm text-muted">
          {dashboardCopy.overview.support}
        </p>
      </section>

      <ul className="flex flex-col gap-3">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="flex min-h-16 cursor-pointer flex-col justify-center rounded-2xl border border-border bg-surface px-5 py-4 transition-colors hover:border-navy hover:bg-navy/5"
            >
              <span className="text-base font-medium text-ink">{link.label}</span>
              <span className="mt-1 text-sm text-muted">{link.hint}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
