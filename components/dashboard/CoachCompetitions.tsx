import { EntryStatus } from "@prisma/client";
import { CompetitionCreateForm } from "@/components/dashboard/CompetitionCreateForm";
import { CompetitionRegisterForm } from "@/components/dashboard/CompetitionRegisterForm";
import { dashboardCopy } from "@/components/dashboard/copy";
import { formatDate, formatKg } from "@/components/dashboard/format";
import type { getCoachCompetitions } from "@/lib/data/dashboard";

type Data = Awaited<ReturnType<typeof getCoachCompetitions>>;
type Competition = Data["upcoming"][number];

const statusLabels: Record<EntryStatus, string> = {
  DRAFT: dashboardCopy.competitionsPage.statusDraft,
  REGISTERED: dashboardCopy.competitionsPage.statusRegistered,
  COMPLETED: dashboardCopy.competitionsPage.statusCompleted,
};

function CompetitionCard({
  competition,
  variant,
  athletes,
}: {
  competition: Competition;
  variant: "upcoming" | "past";
  athletes: Data["athletes"];
}) {
  const totalLabel =
    variant === "past"
      ? dashboardCopy.competitionsPage.resultTotal
      : dashboardCopy.competitionsPage.declaredTotal;

  const registeredIds = new Set(competition.entries.map((e) => e.userId));
  const availableAthletes = athletes.filter(
    (athlete) => !registeredIds.has(athlete.id),
  );

  return (
    <article className="min-w-0 border border-border bg-surface">
      <div className="border-b border-border px-4 py-3 sm:px-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate font-display text-base uppercase tracking-tight text-ink">
              {competition.name}
            </h3>
            <p className="mt-0.5 truncate text-xs text-muted">
              {formatDate(competition.date)}
              {competition.location ? ` / ${competition.location}` : ""}
            </p>
          </div>
          <p className="shrink-0 text-xs text-muted">
            {competition.entries.length}{" "}
            {dashboardCopy.competitionsPage.athletesShort}
          </p>
        </div>
      </div>

      {competition.entries.length === 0 ? (
        <p className="px-4 py-4 text-sm text-muted sm:px-5">
          {dashboardCopy.competitionsPage.noEntries}
        </p>
      ) : (
        <ul className="divide-y divide-border">
          {competition.entries.map((entry) => (
            <li
              key={entry.id}
              className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5"
            >
              <div className="min-w-0">
                <p className="truncate text-sm text-ink">{entry.user.name}</p>
                <p className="truncate text-xs text-muted">
                  {entry.category ?? "-"} / {statusLabels[entry.status]}
                  {variant === "past" ? ` / ${totalLabel.toLowerCase()}` : ""}
                </p>
              </div>
              <p className="shrink-0 font-display text-sm text-ink">
                {formatKg(entry.declaredTotal)}
              </p>
            </li>
          ))}
        </ul>
      )}

      {variant === "upcoming" ? (
        <CompetitionRegisterForm
          competitionId={competition.id}
          athletes={availableAthletes}
        />
      ) : null}
    </article>
  );
}

export function CoachCompetitions({ data }: { data: Data }) {
  return (
    <div className="flex flex-col gap-8">
      <CompetitionCreateForm />

      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
        <li className="border border-border bg-surface p-3">
          <p className="text-xs text-muted">
            {dashboardCopy.competitionsPage.kpiUpcoming}
          </p>
          <p className="mt-1 font-display text-2xl text-ink">
            {data.counts.upcoming}
          </p>
        </li>
        <li className="border border-border bg-surface p-3">
          <p className="text-xs text-muted">
            {dashboardCopy.competitionsPage.kpiEntries}
          </p>
          <p className="mt-1 font-display text-2xl text-ink">
            {data.counts.entriesUpcoming}
          </p>
        </li>
        <li className="border border-border bg-surface p-3">
          <p className="text-xs text-muted">
            {dashboardCopy.competitionsPage.kpiPast}
          </p>
          <p className="mt-1 font-display text-2xl text-ink">
            {data.counts.past}
          </p>
        </li>
        <li className="border border-border bg-surface p-3">
          <p className="text-xs text-muted">
            {dashboardCopy.competitionsPage.kpiResults}
          </p>
          <p className="mt-1 font-display text-2xl text-ink">
            {data.counts.entriesPast}
          </p>
        </li>
      </ul>

      <section className="min-w-0">
        <div className="mb-3 flex items-baseline justify-between gap-3">
          <h2 className="font-display text-xs uppercase tracking-[0.14em] text-navy">
            {dashboardCopy.competitionsPage.upcoming}
          </h2>
          <p className="text-xs text-muted">{data.counts.upcoming}</p>
        </div>
        {data.upcoming.length === 0 ? (
          <p className="border border-dashed border-border px-4 py-6 text-sm text-muted">
            {dashboardCopy.competitionsPage.emptyUpcoming}
          </p>
        ) : (
          <div className="flex flex-col gap-4">
            {data.upcoming.map((competition) => (
              <CompetitionCard
                key={competition.id}
                competition={competition}
                variant="upcoming"
                athletes={data.athletes}
              />
            ))}
          </div>
        )}
      </section>

      <section className="min-w-0">
        <div className="mb-3 flex items-baseline justify-between gap-3">
          <h2 className="font-display text-xs uppercase tracking-[0.14em] text-navy">
            {dashboardCopy.competitionsPage.past}
          </h2>
          <p className="text-xs text-muted">{data.counts.past}</p>
        </div>
        {data.past.length === 0 ? (
          <p className="border border-dashed border-border px-4 py-6 text-sm text-muted">
            {dashboardCopy.competitionsPage.emptyPast}
          </p>
        ) : (
          <div className="flex flex-col gap-4">
            {data.past.map((competition) => (
              <CompetitionCard
                key={competition.id}
                competition={competition}
                variant="past"
                athletes={data.athletes}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
