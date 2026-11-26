import Link from "next/link";
import { dashboardCopy } from "@/components/dashboard/copy";
import { formatDate, formatPct } from "@/components/dashboard/format";
import { exerciseLabels } from "@/lib/data/dashboard";
import type { getCoachOverview } from "@/lib/data/dashboard";

type Data = Awaited<ReturnType<typeof getCoachOverview>>;

const quickLinks = [
  {
    href: "/dashboard/coach/adherents",
    label: dashboardCopy.overview.linkAthletes,
    hint: dashboardCopy.overview.linkAthletesHint,
  },
  {
    href: "/dashboard/coach/sante",
    label: dashboardCopy.overview.linkHealth,
    hint: dashboardCopy.overview.linkHealthHint,
  },
  {
    href: "/dashboard/coach/competitions",
    label: dashboardCopy.overview.linkCompetitions,
    hint: dashboardCopy.overview.linkCompetitionsHint,
  },
] as const;

function KpiLink({
  href,
  label,
  value,
  hint,
  emphasize,
}: {
  href: string;
  label: string;
  value: string;
  hint?: string;
  emphasize?: boolean;
}) {
  return (
    <li>
      <Link
        href={href}
        className={`block h-full border border-border bg-surface p-3 transition-colors hover:border-navy sm:p-4 ${
          emphasize ? "border-navy/40" : ""
        }`}
      >
        <p className="truncate text-xs text-muted sm:text-sm">{label}</p>
        <p
          className={`mt-1 truncate font-display text-2xl sm:text-3xl ${
            emphasize ? "text-navy" : "text-ink"
          }`}
        >
          {value}
        </p>
        {hint ? (
          <p className="mt-1 truncate text-xs text-muted">{hint}</p>
        ) : null}
      </Link>
    </li>
  );
}

export function CoachOverview({
  data,
  userName,
}: {
  data: Data;
  userName: string;
}) {
  const {
    kpis,
    priorities,
    presence,
    recentSessions,
    nextCompetition,
  } = data;
  const sessionPct = formatPct(kpis.activeThisWeek, kpis.athleteCount);
  const firstName = userName.split(" ")[0] ?? userName;

  return (
    <div className="flex flex-col gap-8">
      <section className="border border-border bg-surface px-4 py-5 sm:px-5">
        <p className="font-display text-xs uppercase tracking-[0.14em] text-navy">
          {dashboardCopy.overview.greeting}
        </p>
        <h2 className="mt-1 font-display text-2xl uppercase tracking-tight text-ink sm:text-3xl">
          {firstName}
        </h2>
        <p className="mt-2 max-w-xl text-sm text-muted">
          {kpis.activeThisWeek}/{kpis.athleteCount} présents cette semaine (
          {sessionPct}).{" "}
          {kpis.urgentCount > 0
            ? `${kpis.urgentCount} dossier${kpis.urgentCount > 1 ? "s" : ""} à traiter.`
            : dashboardCopy.overview.noPriorities}
        </p>
      </section>

      <section aria-label="Indicateurs">
        <ul className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
          <KpiLink
            href="/dashboard/coach/adherents"
            label={dashboardCopy.overview.kpiAthletes}
            value={String(kpis.athleteCount)}
          />
          <KpiLink
            href="/dashboard/coach/adherents"
            label={dashboardCopy.overview.kpiSessions}
            value={`${kpis.activeThisWeek}/${kpis.athleteCount}`}
            hint={`${sessionPct} / ${dashboardCopy.overview.kpiSessionTarget}`}
          />
          <KpiLink
            href="/dashboard/coach/sante"
            label={dashboardCopy.overview.kpiHealth}
            value={String(kpis.urgentCount)}
            emphasize={kpis.urgentCount > 0}
          />
          <KpiLink
            href="/dashboard/coach/competitions"
            label={dashboardCopy.overview.kpiCompetitions}
            value={String(kpis.upcomingCompetitionCount)}
          />
        </ul>
      </section>

      <section>
        <h2 className="font-display text-xs uppercase tracking-[0.14em] text-navy">
          {dashboardCopy.overview.quickLinks}
        </h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-3">
          {quickLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="flex min-h-11 flex-col justify-center border border-border bg-surface px-4 py-3 transition-colors hover:border-navy hover:text-navy"
              >
                <span className="text-sm font-medium text-ink">{link.label}</span>
                <span className="mt-0.5 text-xs text-muted">{link.hint}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid gap-8 lg:grid-cols-2">
        <section className="min-w-0">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="font-display text-xs uppercase tracking-[0.14em] text-navy">
              {dashboardCopy.overview.priorities}
            </h2>
            <Link
              href="/dashboard/coach/sante"
              className="shrink-0 text-xs text-navy underline-offset-2 hover:underline"
            >
              {dashboardCopy.seeAll}
            </Link>
          </div>
          {priorities.length === 0 ? (
            <p className="mt-3 border border-dashed border-border px-4 py-5 text-sm text-muted">
              {dashboardCopy.overview.noPriorities}
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-border border border-border bg-surface">
              {priorities.map((item) => (
                <li key={item.id}>
                  <Link
                    href={`/dashboard/coach/adherents/${item.athleteId}`}
                    className="flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-background"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm text-ink">{item.name}</p>
                      <p className="text-xs text-muted">
                        {item.kind === "health"
                          ? dashboardCopy.overview.priorityHealth
                          : dashboardCopy.overview.priorityMembership}
                        {item.expiresAt
                          ? ` / ${formatDate(item.expiresAt)}`
                          : ""}
                      </p>
                    </div>
                    <span className="shrink-0 bg-navy px-2 py-1 text-[0.7rem] font-medium uppercase tracking-wide text-white">
                      Urgent
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="min-w-0">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="font-display text-xs uppercase tracking-[0.14em] text-navy">
              {dashboardCopy.overview.nextCompetition}
            </h2>
            <Link
              href="/dashboard/coach/competitions"
              className="shrink-0 text-xs text-navy underline-offset-2 hover:underline"
            >
              {dashboardCopy.seeAll}
            </Link>
          </div>
          {!nextCompetition ? (
            <p className="mt-3 border border-dashed border-border px-4 py-5 text-sm text-muted">
              {dashboardCopy.noCompetitions}
            </p>
          ) : (
            <div className="mt-3 border border-border bg-surface px-4 py-4">
              <p className="font-display text-lg uppercase tracking-tight text-ink">
                {nextCompetition.name}
              </p>
              <p className="mt-1 text-sm text-muted">
                {formatDate(nextCompetition.date)}
                {nextCompetition.location
                  ? ` / ${nextCompetition.location}`
                  : ""}
              </p>
              <p className="mt-3 text-sm text-ink">
                {nextCompetition._count.entries}{" "}
                {dashboardCopy.overview.entries}
              </p>
            </div>
          )}

          <h2 className="mt-6 font-display text-xs uppercase tracking-[0.14em] text-navy">
            {dashboardCopy.overview.presence}
          </h2>
          {presence.absent.length === 0 ? (
            <p className="mt-3 text-sm text-muted">
              {dashboardCopy.overview.presenceOk}
            </p>
          ) : (
            <div className="mt-3 border border-border bg-surface px-4 py-3">
              <p className="text-xs text-muted">
                {dashboardCopy.overview.absent} ({presence.absent.length})
              </p>
              <p className="mt-2 text-sm leading-relaxed text-ink">
                {presence.absent.map((athlete) => athlete.name).join(", ")}
              </p>
              <p className="mt-3 text-xs text-muted">
                {dashboardCopy.overview.present}: {presence.present.length}/
                {kpis.athleteCount}
              </p>
            </div>
          )}
        </section>
      </div>

      <section className="min-w-0">
        <h2 className="font-display text-xs uppercase tracking-[0.14em] text-navy">
          {dashboardCopy.overview.recentActivity}
        </h2>
        {recentSessions.length === 0 ? (
          <p className="mt-3 text-sm text-muted">{dashboardCopy.noSessions}</p>
        ) : (
          <ul className="mt-3 divide-y divide-border border border-border bg-surface">
            {recentSessions.slice(0, 5).map((session) => (
              <li key={session.id} className="px-4 py-3">
                <div className="flex items-baseline justify-between gap-3">
                  <Link
                    href={`/dashboard/coach/adherents/${session.user.id}`}
                    className="min-w-0 truncate text-sm font-medium text-ink hover:text-navy hover:underline"
                  >
                    {session.user.name}
                  </Link>
                  <p className="shrink-0 text-xs text-muted">
                    {formatDate(session.date)}
                  </p>
                </div>
                {session.notes ? (
                  <p className="mt-1 truncate text-xs text-muted">
                    {session.notes}
                  </p>
                ) : null}
                <p className="mt-1.5 text-xs leading-relaxed text-ink">
                  {session.sets
                    .slice(0, 3)
                    .map(
                      (set) =>
                        `${exerciseLabels[set.exercise]} ${set.weightKg}kg`,
                    )
                    .join(" / ")}
                  {session.sets.length > 3
                    ? ` / +${session.sets.length - 3}`
                    : ""}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
