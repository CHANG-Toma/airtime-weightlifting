import { EntryStatus } from "@prisma/client";
import { dashboardCopy } from "@/components/dashboard/copy";
import { formatDate, formatKg } from "@/components/dashboard/format";
import type { getCoachCompetitions } from "@/lib/data/dashboard";

type Data = Awaited<ReturnType<typeof getCoachCompetitions>>;

const statusLabels: Record<EntryStatus, string> = {
  DRAFT: dashboardCopy.competitionsPage.statusDraft,
  REGISTERED: dashboardCopy.competitionsPage.statusRegistered,
  COMPLETED: dashboardCopy.competitionsPage.statusCompleted,
};

export function CoachCompetitions({ competitions }: { competitions: Data }) {
  if (competitions.length === 0) {
    return (
      <p className="text-sm text-muted">{dashboardCopy.noCompetitions}</p>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {competitions.map((competition) => (
        <section
          key={competition.id}
          className="min-w-0 border border-border bg-surface"
        >
          <div className="border-b border-border px-4 py-3 sm:px-5">
            <h2 className="truncate font-display text-base uppercase tracking-tight text-ink">
              {competition.name}
            </h2>
            <p className="mt-0.5 truncate text-xs text-muted">
              {formatDate(competition.date)}
              {competition.location ? ` / ${competition.location}` : ""}
              {` / ${competition.entries.length} ${dashboardCopy.overview.entries}`}
            </p>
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
                    </p>
                  </div>
                  <p className="shrink-0 font-display text-sm text-ink">
                    {formatKg(entry.declaredTotal)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}
