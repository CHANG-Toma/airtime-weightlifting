import Link from "next/link";
import {
  coachToolLinks,
  dashboardCopy,
} from "@/components/dashboard/copy";
import { formatDate } from "@/components/dashboard/format";
import type { getCoachOverview } from "@/lib/data/dashboard";

type Data = Awaited<ReturnType<typeof getCoachOverview>>;

export function CoachOverview({
  data,
  userName,
}: {
  data: Data;
  userName: string;
}) {
  const copy = dashboardCopy.overview;
  const firstName = userName.split(" ")[0] || userName || "Coach";
  const { kpis, priorities, nextCompetition, recentSessions } = data;

  return (
    <div className="flex flex-col gap-6 animate-rise">
      <section>
        <p className="font-display text-xs uppercase tracking-[0.14em] text-navy">
          {copy.greeting}
        </p>
        <h1 className="mt-1 font-display text-3xl uppercase tracking-tight text-ink">
          {firstName}
        </h1>
        <p className="mt-2 text-sm text-muted">{copy.support}</p>
      </section>

      <section className="grid grid-cols-3 gap-2">
        <div className="rounded-2xl border border-border bg-surface px-3 py-3">
          <p className="text-xs text-muted">{copy.athletesKpi}</p>
          <p className="mt-1 font-display text-2xl tabular-nums text-ink">
            {kpis.athleteCount}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface px-3 py-3">
          <p className="text-xs text-muted">{copy.presentKpi}</p>
          <p className="mt-1 font-display text-2xl tabular-nums text-ink">
            {kpis.activeThisWeek}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface px-3 py-3">
          <p className="text-xs text-muted">{copy.alertsKpi}</p>
          <p
            className={`mt-1 font-display text-2xl tabular-nums ${
              kpis.urgentCount > 0 ? "text-navy" : "text-ink"
            }`}
          >
            {kpis.urgentCount}
          </p>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex items-end justify-between gap-3">
          <h2 className="font-display text-xs uppercase tracking-[0.14em] text-navy">
            {copy.prioritiesTitle}
          </h2>
          {kpis.urgentCount > 0 ? (
            <Link
              href="/dashboard/coach/sante"
              className="text-sm text-muted transition-colors hover:text-navy"
            >
              {dashboardCopy.seeAll}
            </Link>
          ) : null}
        </div>
        {priorities.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted">
            {copy.prioritiesEmpty}
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {priorities.map((item) => (
              <li key={item.id}>
                <Link
                  href={`/dashboard/coach/adherents/${item.athleteId}`}
                  className="flex min-h-14 items-center justify-between gap-3 rounded-2xl border border-border bg-surface px-4 py-3 transition-colors hover:border-navy hover:bg-navy/5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink">
                      {item.name}
                    </p>
                    <p className="text-xs text-muted">
                      {item.kind === "health"
                        ? copy.priorityHealth
                        : copy.priorityMembership}
                      {item.expiresAt
                        ? ` / ${formatDate(item.expiresAt)}`
                        : ""}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-medium text-navy">
                    {item.kind === "health"
                      ? copy.priorityHealth
                      : copy.priorityMembership}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-display text-xs uppercase tracking-[0.14em] text-navy">
          {copy.nextCompTitle}
        </h2>
        {nextCompetition ? (
          <Link
            href="/dashboard/coach/competitions"
            className="flex min-h-16 flex-col justify-center rounded-2xl border border-border bg-surface px-4 py-4 transition-colors hover:border-navy hover:bg-navy/5"
          >
            <p className="text-base font-medium text-ink">
              {nextCompetition.name}
            </p>
            <p className="mt-1 text-sm text-muted">
              {formatDate(nextCompetition.date)}
              {" / "}
              {nextCompetition._count.entries} {copy.entries}
            </p>
          </Link>
        ) : (
          <p className="rounded-2xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted">
            {copy.nextCompEmpty}
          </p>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-display text-xs uppercase tracking-[0.14em] text-navy">
          {copy.toolsTitle}
        </h2>
        <ul className="flex flex-col gap-2">
          {coachToolLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="flex min-h-14 flex-col justify-center rounded-2xl border border-border bg-surface px-4 py-3.5 transition-colors hover:border-navy hover:bg-navy/5"
              >
                <span className="text-sm font-medium text-ink">{link.label}</span>
                <span className="mt-0.5 text-xs text-muted">{link.hint}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {recentSessions.length > 0 ? (
        <section className="flex flex-col gap-3">
          <h2 className="font-display text-xs uppercase tracking-[0.14em] text-navy">
            {copy.recentTitle}
          </h2>
          <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
            {recentSessions.slice(0, 5).map((session) => (
              <li
                key={session.id}
                className="flex items-baseline justify-between gap-3 px-4 py-3"
              >
                <p className="truncate text-sm font-medium text-ink">
                  {session.user.name}
                </p>
                <p className="shrink-0 text-xs text-muted">
                  {formatDate(session.date)}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
