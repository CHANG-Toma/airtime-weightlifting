"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { dashboardCopy } from "@/components/dashboard/copy";
import { formatDate, formatKg } from "@/components/dashboard/format";
import { exerciseLabels } from "@/lib/data/dashboard";
import type { getAthleteStats } from "@/lib/data/athlete-stats";

type Data = NonNullable<Awaited<ReturnType<typeof getAthleteStats>>>;
export type AthleteTab = "competition" | "training" | "stats";

function formatRatio(value: number | null) {
  if (value == null) return "-";
  return `${Math.round(value * 100)} %`;
}

function formatWhen(startsAt: Date, endsAt: Date) {
  const day = new Intl.DateTimeFormat("fr-FR", {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(startsAt);
  const time = new Intl.DateTimeFormat("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${day} · ${time.format(startsAt)}–${time.format(endsAt)}`;
}

export function CoachAthleteProfile({
  data,
  tab,
}: {
  data: Data;
  tab: AthleteTab;
}) {
  const router = useRouter();
  const copy = dashboardCopy.athleteStats;
  const { athlete, competence, competitions, reservations, sessions } = data;

  const tabs: { id: AthleteTab; label: string }[] = [
    { id: "competition", label: copy.tabCompetition },
    { id: "training", label: copy.tabTraining },
    { id: "stats", label: copy.tabStats },
  ];

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard/coach/adherents"
          className="inline-flex h-11 items-center text-sm text-navy underline-offset-2 hover:underline"
        >
          ← {copy.back}
        </Link>
        <Link
          href={`/dashboard/coach/adherents/${athlete.id}/edit`}
          className="inline-flex h-11 items-center rounded-xl border border-border px-4 text-sm font-medium text-ink hover:border-navy hover:text-navy"
        >
          {dashboardCopy.athletes.edit}
        </Link>
      </div>

      <header className="rounded-2xl border border-border bg-surface p-4">
        <h2 className="font-display text-2xl uppercase tracking-tight text-ink">
          {athlete.name}
        </h2>
        <p className="mt-1 text-sm text-muted">
          {athlete.weightCategory ?? "—"}
          {athlete.age != null ? ` · ${athlete.age} ans` : ""}
          {athlete.ffhmLicence ? ` · ${athlete.ffhmLicence}` : ""}
        </p>
        <p className="mt-3 font-display text-3xl text-ink">
          {formatKg(competence.lifts.total)}
        </p>
      </header>

      <nav className="grid grid-cols-3 gap-1.5 rounded-2xl border border-border bg-surface p-1.5">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() =>
              router.push(
                `/dashboard/coach/adherents/${athlete.id}?tab=${item.id}`,
              )
            }
            className={`inline-flex h-11 items-center justify-center rounded-xl px-1 text-xs font-medium sm:text-sm ${
              tab === item.id ? "bg-navy text-white" : "text-ink"
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {tab === "competition" ? (
        <div className="flex flex-col gap-6">
          <section>
            <h3 className="font-display text-xs uppercase tracking-[0.14em] text-navy">
              {copy.upcoming}
            </h3>
            {competitions.upcoming.length === 0 ? (
              <p className="mt-2 text-sm text-muted">{copy.noCompetitions}</p>
            ) : (
              <ul className="mt-2 divide-y divide-border rounded-2xl border border-border bg-surface">
                {competitions.upcoming.map((entry) => (
                  <li
                    key={entry.id}
                    className="flex items-baseline justify-between gap-3 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm text-ink">
                        {entry.competition.name}
                      </p>
                      <p className="text-xs text-muted">
                        {formatDate(entry.competition.date)}
                        {entry.category ? ` · ${entry.category}` : ""}
                      </p>
                    </div>
                    <p className="shrink-0 text-sm text-ink">
                      {formatKg(entry.declaredTotal)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section>
            <h3 className="font-display text-xs uppercase tracking-[0.14em] text-navy">
              {copy.past}
            </h3>
            {competitions.past.length === 0 ? (
              <p className="mt-2 text-sm text-muted">{copy.noCompetitions}</p>
            ) : (
              <ul className="mt-2 divide-y divide-border rounded-2xl border border-border bg-surface">
                {competitions.past.map((entry) => (
                  <li
                    key={entry.id}
                    className="flex items-baseline justify-between gap-3 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm text-ink">
                        {entry.competition.name}
                      </p>
                      <p className="text-xs text-muted">
                        {formatDate(entry.competition.date)}
                        {entry.category ? ` · ${entry.category}` : ""}
                      </p>
                    </div>
                    <p className="shrink-0 font-display text-sm text-ink">
                      {formatKg(entry.resultTotal ?? entry.declaredTotal)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      ) : null}

      {tab === "training" ? (
        <div className="flex flex-col gap-6">
          <section>
            <h3 className="font-display text-xs uppercase tracking-[0.14em] text-navy">
              {copy.presence}
            </h3>
            {reservations.length === 0 ? (
              <p className="mt-2 text-sm text-muted">{copy.noPresence}</p>
            ) : (
              <ul className="mt-2 divide-y divide-border rounded-2xl border border-border bg-surface">
                {reservations.map((reservation) => (
                  <li key={reservation.id} className="px-4 py-3">
                    <p className="text-sm font-medium text-ink">
                      {reservation.title}
                    </p>
                    <p className="text-xs text-muted">
                      {formatWhen(reservation.startsAt, reservation.endsAt)}
                      {reservation.isPast ? " · passé" : ""}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section>
            <h3 className="font-display text-xs uppercase tracking-[0.14em] text-navy">
              {copy.sessions}
            </h3>
            {sessions.length === 0 ? (
              <p className="mt-2 text-sm text-muted">{dashboardCopy.noSessions}</p>
            ) : (
              <ul className="mt-2 divide-y divide-border rounded-2xl border border-border bg-surface">
                {sessions.map((session) => (
                  <li key={session.id} className="px-4 py-3">
                    <p className="text-sm text-ink">{formatDate(session.date)}</p>
                    <p className="mt-1 text-xs text-muted">
                      {session.sets
                        .map(
                          (set) =>
                            `${exerciseLabels[set.exercise]} ${set.weightKg}kg`,
                        )
                        .join(" · ")}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      ) : null}

      {tab === "stats" ? (
        <div className="flex flex-col gap-6">
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {(
              [
                ["snatch", dashboardCopy.overview.tableSnatch],
                ["cleanAndJerk", dashboardCopy.overview.tableCleanJerk],
                ["frontSquat", "Squat av."],
                ["backSquat", "Squat ar."],
                ["total", dashboardCopy.overview.tableTotal],
              ] as const
            ).map(([key, label]) => (
              <li
                key={key}
                className="rounded-2xl border border-border bg-surface p-3"
              >
                <p className="text-xs text-muted">{label}</p>
                <p className="mt-1 font-display text-xl text-ink">
                  {formatKg(competence.lifts[key])}
                </p>
              </li>
            ))}
          </ul>

          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <li className="rounded-2xl border border-border bg-surface p-3">
              <p className="text-xs text-muted">{copy.snatchToCj}</p>
              <p className="mt-1 font-display text-xl text-ink">
                {formatRatio(competence.ratios.snatchToCj)}
              </p>
            </li>
            <li className="rounded-2xl border border-border bg-surface p-3">
              <p className="text-xs text-muted">{copy.frontToCj}</p>
              <p className="mt-1 font-display text-xl text-ink">
                {formatRatio(competence.ratios.frontSquatToCj)}
              </p>
            </li>
            <li className="rounded-2xl border border-border bg-surface p-3">
              <p className="text-xs text-muted">{copy.backToCj}</p>
              <p className="mt-1 font-display text-xl text-ink">
                {formatRatio(competence.ratios.backSquatToCj)}
              </p>
            </li>
            <li className="rounded-2xl border border-border bg-surface p-3">
              <p className="text-xs text-muted">{copy.sessions30}</p>
              <p className="mt-1 font-display text-xl text-ink">
                {data.sessionsLast30Days}
              </p>
            </li>
          </ul>

          <ul className="flex flex-col gap-2">
            {competence.insights.map((insight) => (
              <li
                key={insight.id}
                className="rounded-2xl border border-border bg-surface px-4 py-3"
              >
                <p className="text-sm font-medium text-ink">{insight.title}</p>
                <p className="mt-1 text-sm text-muted">{insight.detail}</p>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
