import Link from "next/link";
import { dashboardCopy } from "@/components/dashboard/copy";
import { formatDate, formatKg } from "@/components/dashboard/format";
import { exerciseLabels } from "@/lib/data/dashboard";
import type { getAthleteStats } from "@/lib/data/athlete-stats";
import type { CompetenceInsight } from "@/lib/analysis/competence";

type Data = NonNullable<Awaited<ReturnType<typeof getAthleteStats>>>;

function kindLabel(kind: CompetenceInsight["kind"]) {
  if (kind === "strength") return dashboardCopy.athleteStats.strengths;
  if (kind === "focus") return dashboardCopy.athleteStats.focus;
  return dashboardCopy.athleteStats.info;
}

function kindClass(kind: CompetenceInsight["kind"]) {
  if (kind === "strength") return "border-navy/30 bg-navy/5";
  if (kind === "focus") return "border-border bg-surface";
  return "border-border bg-background";
}

function formatRatio(value: number | null) {
  if (value == null) return "-";
  return `${Math.round(value * 100)} %`;
}

export function CoachAthleteStats({ data }: { data: Data }) {
  const {
    athlete,
    competence,
    loadSuggestions,
    sessions,
    competitions,
    sessionsLast30Days,
  } = data;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard/coach/adherents"
          className="text-sm text-navy underline-offset-2 hover:underline"
        >
          ← {dashboardCopy.athleteStats.back}
        </Link>
        <Link
          href={`/dashboard/coach/adherents/${athlete.id}/edit`}
          className="inline-flex h-9 items-center border border-border px-3 text-xs font-medium text-ink transition-colors hover:border-navy hover:text-navy"
        >
          {dashboardCopy.athletes.edit}
        </Link>
      </div>

      <section className="border border-border bg-surface p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-display text-xl uppercase tracking-tight text-ink">
              {athlete.name}
            </h2>
            <p className="mt-1 text-sm text-muted">
              {athlete.weightCategory ?? "-"}
              {athlete.age != null
                ? ` / ${athlete.age} ${dashboardCopy.athletes.age}`
                : ""}
              {athlete.ffhmLicence ? ` / ${athlete.ffhmLicence}` : ""}
            </p>
            {athlete.guardianContact ? (
              <p className="mt-1 text-xs text-muted">{athlete.guardianContact}</p>
            ) : null}
          </div>
          <div className="text-right">
            <p className="text-xs text-muted">
              {dashboardCopy.overview.tableTotal}
            </p>
            <p className="font-display text-3xl text-ink">
              {formatKg(competence.lifts.total)}
            </p>
          </div>
        </div>
      </section>

      <section>
        <h2 className="font-display text-xs uppercase tracking-[0.14em] text-navy">
          {dashboardCopy.athleteStats.lifts}
        </h2>
        <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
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
              className="min-w-0 border border-border bg-surface p-3"
            >
              <p className="truncate text-xs text-muted">{label}</p>
              <p className="mt-1 font-display text-xl text-ink">
                {formatKg(competence.lifts[key])}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="font-display text-xs uppercase tracking-[0.14em] text-navy">
          {dashboardCopy.athleteStats.ratios}
        </h2>
        <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <li className="border border-border bg-surface p-3">
            <p className="text-xs text-muted">
              {dashboardCopy.athleteStats.snatchToCj}
            </p>
            <p className="mt-1 font-display text-xl text-ink">
              {formatRatio(competence.ratios.snatchToCj)}
            </p>
          </li>
          <li className="border border-border bg-surface p-3">
            <p className="text-xs text-muted">
              {dashboardCopy.athleteStats.frontToCj}
            </p>
            <p className="mt-1 font-display text-xl text-ink">
              {formatRatio(competence.ratios.frontSquatToCj)}
            </p>
          </li>
          <li className="border border-border bg-surface p-3">
            <p className="text-xs text-muted">
              {dashboardCopy.athleteStats.backToCj}
            </p>
            <p className="mt-1 font-display text-xl text-ink">
              {formatRatio(competence.ratios.backSquatToCj)}
            </p>
          </li>
          <li className="border border-border bg-surface p-3">
            <p className="text-xs text-muted">
              {dashboardCopy.athleteStats.sessions30}
            </p>
            <p className="mt-1 font-display text-xl text-ink">
              {sessionsLast30Days}
            </p>
          </li>
        </ul>
      </section>

      <section>
        <h2 className="font-display text-xs uppercase tracking-[0.14em] text-navy">
          {dashboardCopy.athleteStats.competence}
        </h2>
        <ul className="mt-3 flex flex-col gap-2">
          {competence.insights.map((insight) => (
            <li
              key={insight.id}
              className={`border px-4 py-3 ${kindClass(insight.kind)}`}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-sm font-medium text-ink">{insight.title}</p>
                <p className="text-[0.7rem] uppercase tracking-wide text-muted">
                  {kindLabel(insight.kind)}
                </p>
              </div>
              <p className="mt-1 text-sm text-muted">{insight.detail}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="border border-dashed border-navy/40 bg-navy/5 px-4 py-4">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-display text-xs uppercase tracking-[0.14em] text-navy">
            {dashboardCopy.athleteStats.aiTitle}
          </h2>
          <span className="bg-navy px-2 py-0.5 text-[0.7rem] font-medium uppercase tracking-wide text-white">
            {dashboardCopy.athleteStats.aiBadge}
          </span>
        </div>
        <p className="mt-2 text-sm text-muted">{competence.aiReady.message}</p>
        <p className="mt-1 text-xs text-muted">
          {dashboardCopy.athleteStats.aiHint}
        </p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {(
            [
              ["snatch", dashboardCopy.overview.tableSnatch],
              ["cleanAndJerk", dashboardCopy.overview.tableCleanJerk],
              ["frontSquat", "Squat av."],
              ["backSquat", "Squat ar."],
            ] as const
          ).map(([key, label]) => {
            const loads = loadSuggestions[key];
            if (loads.length === 0) return null;
            return (
              <li key={key} className="border border-border/80 bg-surface px-3 py-3">
                <p className="text-xs text-muted">{label}</p>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {loads.map((load) => (
                    <li
                      key={load.pct}
                      className="border border-border px-2 py-1 text-sm text-ink"
                    >
                      <span className="text-xs text-muted">
                        {load.pct}
                        {dashboardCopy.athleteStats.loadPct}
                      </span>{" "}
                      {formatKg(load.weightKg)}
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ul>
      </section>

      <div className="grid gap-8 lg:grid-cols-2">
        <section className="min-w-0">
          <h2 className="font-display text-xs uppercase tracking-[0.14em] text-navy">
            {dashboardCopy.athleteStats.sessions}
          </h2>
          {sessions.length === 0 ? (
            <p className="mt-3 text-sm text-muted">{dashboardCopy.noSessions}</p>
          ) : (
            <ul className="mt-3 divide-y divide-border border-y border-border">
              {sessions.map((session) => (
                <li key={session.id} className="py-3">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="text-sm text-ink">
                      {formatDate(session.date)}
                    </p>
                    <p className="text-xs text-muted">
                      {session.sets.length} séries
                    </p>
                  </div>
                  {session.notes ? (
                    <p className="mt-1 truncate text-xs text-muted">
                      {session.notes}
                    </p>
                  ) : null}
                  <p className="mt-1 text-xs text-ink">
                    {session.sets
                      .map(
                        (set) =>
                          `${exerciseLabels[set.exercise]} ${set.weightKg}kg`,
                      )
                      .join(" / ")}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="min-w-0">
          <h2 className="font-display text-xs uppercase tracking-[0.14em] text-navy">
            {dashboardCopy.athleteStats.competitions}
          </h2>

          <h3 className="mt-3 text-xs font-medium text-muted">
            {dashboardCopy.athleteStats.upcoming}
          </h3>
          {competitions.upcoming.length === 0 ? (
            <p className="mt-2 text-sm text-muted">
              {dashboardCopy.athleteStats.noCompetitions}
            </p>
          ) : (
            <ul className="mt-2 divide-y divide-border border-y border-border">
              {competitions.upcoming.map((entry) => (
                <li
                  key={entry.id}
                  className="flex items-baseline justify-between gap-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm text-ink">
                      {entry.competition.name}
                    </p>
                    <p className="text-xs text-muted">
                      {formatDate(entry.competition.date)}
                      {entry.category ? ` / ${entry.category}` : ""}
                    </p>
                  </div>
                  <p className="shrink-0 text-sm text-ink">
                    {formatKg(entry.declaredTotal)}
                  </p>
                </li>
              ))}
            </ul>
          )}

          <h3 className="mt-4 text-xs font-medium text-muted">
            {dashboardCopy.athleteStats.past}
          </h3>
          {competitions.past.length === 0 ? (
            <p className="mt-2 text-sm text-muted">
              {dashboardCopy.athleteStats.noCompetitions}
            </p>
          ) : (
            <ul className="mt-2 divide-y divide-border border-y border-border">
              {competitions.past.map((entry) => (
                <li
                  key={entry.id}
                  className="flex items-baseline justify-between gap-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm text-ink">
                      {entry.competition.name}
                    </p>
                    <p className="text-xs text-muted">
                      {formatDate(entry.competition.date)}
                      {entry.category ? ` / ${entry.category}` : ""}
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
    </div>
  );
}
