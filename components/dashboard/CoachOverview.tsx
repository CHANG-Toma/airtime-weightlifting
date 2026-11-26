import Link from "next/link";
import { dashboardCopy } from "@/components/dashboard/copy";
import { formatDate, formatKg, formatPct } from "@/components/dashboard/format";
import { exerciseLabels } from "@/lib/data/dashboard";
import type { getCoachOverview } from "@/lib/data/dashboard";

type Data = Awaited<ReturnType<typeof getCoachOverview>>;
type Athlete = Data["group"][number];

function KpiCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <li className="min-w-0 border border-border bg-surface p-3 sm:p-4">
      <p className="truncate text-xs text-muted sm:text-sm">{label}</p>
      <p className="mt-1 truncate font-display text-2xl text-ink sm:text-3xl">
        {value}
      </p>
      {hint ? (
        <p className="mt-1 truncate text-xs text-muted">{hint}</p>
      ) : null}
    </li>
  );
}

function AthleteMobileCard({ athlete }: { athlete: Athlete }) {
  return (
    <li className="border border-border bg-surface p-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-medium text-ink">{athlete.name}</p>
          <p className="mt-0.5 truncate text-xs text-muted">
            {athlete.weightCategory ?? "-"}
            {athlete.isMinor ? ` / ${dashboardCopy.overview.minor}` : ""}
          </p>
        </div>
        <p className="shrink-0 font-display text-base text-ink">
          {formatKg(athlete.total)}
        </p>
      </div>
      <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
        <div>
          <dt className="text-[0.7rem] uppercase tracking-wide text-muted">
            {dashboardCopy.overview.tableSnatch}
          </dt>
          <dd className="mt-0.5 text-sm text-ink">{formatKg(athlete.snatch)}</dd>
        </div>
        <div>
          <dt className="text-[0.7rem] uppercase tracking-wide text-muted">
            {dashboardCopy.overview.tableCleanJerk}
          </dt>
          <dd className="mt-0.5 text-sm text-ink">
            {formatKg(athlete.cleanAndJerk)}
          </dd>
        </div>
        <div>
          <dt className="text-[0.7rem] uppercase tracking-wide text-muted">
            {dashboardCopy.overview.tablePresence}
          </dt>
          <dd className="mt-0.5 text-sm text-ink">
            {athlete.activeThisWeek
              ? dashboardCopy.overview.present
              : dashboardCopy.overview.absent}
          </dd>
        </div>
      </dl>
    </li>
  );
}

export function CoachOverview({ data }: { data: Data }) {
  const { kpis, group, healthAlerts, recentSessions, competitions } = data;
  const sessionPct = formatPct(kpis.activeThisWeek, kpis.athleteCount);

  return (
    <div className="flex flex-col gap-8">
      <section aria-label="Indicateurs">
        <ul className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
          <KpiCard
            label={dashboardCopy.overview.kpiAthletes}
            value={String(kpis.athleteCount)}
          />
          <KpiCard
            label={dashboardCopy.overview.kpiSessions}
            value={`${kpis.activeThisWeek}/${kpis.athleteCount}`}
            hint={`${sessionPct} / ${dashboardCopy.overview.kpiSessionTarget}`}
          />
          <KpiCard
            label={dashboardCopy.overview.kpiHealth}
            value={String(kpis.healthAlertCount)}
          />
          <KpiCard
            label={dashboardCopy.overview.kpiCompetitions}
            value={String(kpis.upcomingCompetitionCount)}
          />
        </ul>
      </section>

      <div className="grid gap-8 lg:grid-cols-2">
        <section className="min-w-0">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="font-display text-xs uppercase tracking-[0.14em] text-navy">
              {dashboardCopy.alerts}
            </h2>
            <Link
              href="/dashboard/coach/sante"
              className="shrink-0 text-xs text-navy underline-offset-2 hover:underline"
            >
              {dashboardCopy.seeAll}
            </Link>
          </div>
          {healthAlerts.length === 0 ? (
            <p className="mt-3 text-sm text-muted">{dashboardCopy.noAlerts}</p>
          ) : (
            <ul className="mt-3 divide-y divide-border border-y border-border">
              {healthAlerts.slice(0, 4).map((athlete) => (
                <li key={athlete.id} className="flex items-baseline justify-between gap-3 py-2.5">
                  <p className="min-w-0 truncate text-sm text-ink">
                    {athlete.name}
                  </p>
                  <p className="shrink-0 text-xs text-muted">
                    {athlete.expiresAt ? formatDate(athlete.expiresAt) : "-"}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="min-w-0">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="font-display text-xs uppercase tracking-[0.14em] text-navy">
              {dashboardCopy.overview.upcomingCompetitions}
            </h2>
            <Link
              href="/dashboard/coach/competitions"
              className="shrink-0 text-xs text-navy underline-offset-2 hover:underline"
            >
              {dashboardCopy.seeAll}
            </Link>
          </div>
          {competitions.length === 0 ? (
            <p className="mt-3 text-sm text-muted">
              {dashboardCopy.noCompetitions}
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-border border-y border-border">
              {competitions.map((competition) => (
                <li
                  key={competition.id}
                  className="flex items-baseline justify-between gap-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm text-ink">{competition.name}</p>
                    <p className="truncate text-xs text-muted">
                      {formatDate(competition.date)}
                      {competition.location ? ` / ${competition.location}` : ""}
                    </p>
                  </div>
                  <p className="shrink-0 text-xs text-muted">
                    {competition._count.entries}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="min-w-0">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="font-display text-xs uppercase tracking-[0.14em] text-navy">
            {dashboardCopy.group}
          </h2>
          <Link
            href="/dashboard/coach/adherents"
            className="shrink-0 text-xs text-navy underline-offset-2 hover:underline"
          >
            {dashboardCopy.seeAll}
          </Link>
        </div>

        <ul className="mt-3 flex flex-col gap-2 md:hidden">
          {group.map((athlete) => (
            <AthleteMobileCard key={athlete.id} athlete={athlete} />
          ))}
        </ul>

        <div className="mt-3 hidden overflow-x-auto border border-border md:block">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-surface">
              <tr className="border-b border-border">
                <th className="px-3 py-2.5 font-display text-[0.7rem] uppercase tracking-[0.1em] text-muted">
                  {dashboardCopy.overview.tableAthlete}
                </th>
                <th className="px-2 py-2.5 font-display text-[0.7rem] uppercase tracking-[0.1em] text-muted">
                  {dashboardCopy.overview.tableCategory}
                </th>
                <th className="px-2 py-2.5 text-right font-display text-[0.7rem] uppercase tracking-[0.1em] text-muted">
                  {dashboardCopy.overview.tableBodyWeight}
                </th>
                <th className="px-2 py-2.5 text-right font-display text-[0.7rem] uppercase tracking-[0.1em] text-muted">
                  {dashboardCopy.overview.tableSnatch}
                </th>
                <th className="px-2 py-2.5 text-right font-display text-[0.7rem] uppercase tracking-[0.1em] text-muted">
                  {dashboardCopy.overview.tableCleanJerk}
                </th>
                <th className="px-2 py-2.5 text-right font-display text-[0.7rem] uppercase tracking-[0.1em] text-muted">
                  {dashboardCopy.overview.tableTotal}
                </th>
                <th className="px-3 py-2.5 text-right font-display text-[0.7rem] uppercase tracking-[0.1em] text-muted">
                  {dashboardCopy.overview.tablePresence}
                </th>
              </tr>
            </thead>
            <tbody>
              {group.map((athlete) => (
                <tr
                  key={athlete.id}
                  className="border-b border-border last:border-b-0"
                >
                  <td className="max-w-[10rem] truncate px-3 py-2.5 text-ink">
                    {athlete.name}
                  </td>
                  <td className="whitespace-nowrap px-2 py-2.5 text-muted">
                    {athlete.weightCategory ?? "-"}
                  </td>
                  <td className="whitespace-nowrap px-2 py-2.5 text-right text-muted">
                    {formatKg(athlete.bodyWeightKg)}
                  </td>
                  <td className="whitespace-nowrap px-2 py-2.5 text-right text-ink">
                    {formatKg(athlete.snatch)}
                  </td>
                  <td className="whitespace-nowrap px-2 py-2.5 text-right text-ink">
                    {formatKg(athlete.cleanAndJerk)}
                  </td>
                  <td className="whitespace-nowrap px-2 py-2.5 text-right font-display text-ink">
                    {formatKg(athlete.total)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-right text-muted">
                    {athlete.activeThisWeek
                      ? dashboardCopy.overview.present
                      : dashboardCopy.overview.absent}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="min-w-0">
        <h2 className="font-display text-xs uppercase tracking-[0.14em] text-navy">
          {dashboardCopy.recentActivity}
        </h2>
        <ul className="mt-3 flex flex-col gap-3">
          {recentSessions.slice(0, 5).map((session) => (
            <li key={session.id} className="border-b border-border pb-3">
              <div className="flex items-baseline justify-between gap-3">
                <p className="min-w-0 truncate text-sm font-medium text-ink">
                  {session.user.name}
                </p>
                <p className="shrink-0 text-xs text-muted">
                  {formatDate(session.date)}
                </p>
              </div>
              {session.notes ? (
                <p className="mt-1 truncate text-xs text-muted">{session.notes}</p>
              ) : null}
              <p className="mt-1.5 text-xs leading-relaxed text-ink">
                {session.sets
                  .map(
                    (set) =>
                      `${exerciseLabels[set.exercise]} ${set.weightKg}kg ${set.sets}×${set.reps}`,
                  )
                  .join(" / ")}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
