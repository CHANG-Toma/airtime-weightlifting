import Link from "next/link";
import { dashboardCopy } from "@/components/dashboard/copy";
import { formatDate, formatKg } from "@/components/dashboard/format";
import { secondaryClass } from "@/components/dashboard/forms";
import type { getCoachAthletes } from "@/lib/data/dashboard";

type Data = Awaited<ReturnType<typeof getCoachAthletes>>;

export function CoachAthletes({ athletes }: { athletes: Data }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <Link
          href="/dashboard/coach/adherents/nouveau"
          className={`${secondaryClass} border-navy bg-navy text-white hover:bg-navy-soft hover:text-white`}
        >
          {dashboardCopy.athleteForm.newAthlete}
        </Link>
      </div>

      {athletes.length === 0 ? (
        <p className="text-sm text-muted">{dashboardCopy.noAthletes}</p>
      ) : (
        <ul className="divide-y divide-border border border-border bg-surface">
          {athletes.map((athlete) => (
            <li key={athlete.id} className="p-4 sm:px-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="truncate font-display text-base uppercase tracking-tight text-ink">
                    {athlete.name}
                  </h2>
                  <p className="mt-0.5 truncate text-xs text-muted">
                    {athlete.weightCategory ?? "-"}
                    {athlete.age != null
                      ? ` / ${athlete.age} ${dashboardCopy.athletes.age}`
                      : ""}
                    {athlete.ffhmLicence ? ` / ${athlete.ffhmLicence}` : ""}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-2">
                  <p className="font-display text-lg text-ink">
                    {formatKg(athlete.total)}
                  </p>
                  <div className="flex gap-2">
                    <Link
                      href={`/dashboard/coach/adherents/${athlete.id}`}
                      className="inline-flex h-9 items-center border border-border px-3 text-xs font-medium text-ink transition-colors hover:border-navy hover:text-navy"
                    >
                      {dashboardCopy.athletes.viewStats}
                    </Link>
                    <Link
                      href={`/dashboard/coach/adherents/${athlete.id}/edit`}
                      className="inline-flex h-9 items-center border border-border px-3 text-xs font-medium text-ink transition-colors hover:border-navy hover:text-navy"
                    >
                      {dashboardCopy.athletes.edit}
                    </Link>
                  </div>
                </div>
              </div>

              <dl className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
                <div>
                  <dt className="text-[0.7rem] uppercase tracking-wide text-muted">
                    {dashboardCopy.overview.tableBodyWeight}
                  </dt>
                  <dd className="mt-0.5 text-sm text-ink">
                    {formatKg(athlete.bodyWeightKg)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[0.7rem] uppercase tracking-wide text-muted">
                    {dashboardCopy.overview.tableSnatch}
                  </dt>
                  <dd className="mt-0.5 text-sm text-ink">
                    {formatKg(athlete.snatch)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[0.7rem] uppercase tracking-wide text-muted">
                    {dashboardCopy.overview.tableCleanJerk}
                  </dt>
                  <dd className="mt-0.5 text-sm text-ink">
                    {formatKg(athlete.cleanAndJerk)}
                  </dd>
                </div>
                <div className="col-span-3 sm:col-span-2">
                  <dt className="text-[0.7rem] uppercase tracking-wide text-muted">
                    {dashboardCopy.athletes.guardian}
                  </dt>
                  <dd className="mt-0.5 truncate text-sm text-ink">
                    {athlete.guardianContact ??
                      dashboardCopy.athletes.noGuardian}
                  </dd>
                </div>
                <div className="col-span-3 sm:col-span-1">
                  <dt className="text-[0.7rem] uppercase tracking-wide text-muted">
                    {dashboardCopy.athletes.lastSession}
                  </dt>
                  <dd className="mt-0.5 text-sm text-ink">
                    {athlete.lastSessionAt
                      ? formatDate(athlete.lastSessionAt)
                      : dashboardCopy.athletes.none}
                  </dd>
                </div>
              </dl>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
