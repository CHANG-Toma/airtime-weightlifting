import { AdherentTrainingCalendar } from "@/components/dashboard/AdherentTrainingCalendar";
import { SessionLogForm } from "@/components/dashboard/SessionLogForm";
import { dashboardCopy } from "@/components/dashboard/copy";
import { formatDate } from "@/components/dashboard/format";
import { exerciseLabels } from "@/lib/data/dashboard";
import type { getAdherentDashboard } from "@/lib/data/dashboard";

type Data = Awaited<ReturnType<typeof getAdherentDashboard>>;

export function AdherentDashboard({ data }: { data: Data }) {
  const {
    user,
    sessions,
    lifts,
    sessionsThisWeek,
    trainingCalendar,
    movementStats,
  } = data;
  const copy = dashboardCopy.adherent;
  const firstName = user.name.split(" ")[0] ?? user.name;
  const maxesWithValue = movementStats.filter((item) => item.bestKg != null);

  return (
    <div className="flex flex-col gap-6 animate-rise pb-[max(1rem,env(safe-area-inset-bottom))]">
      <div className="flex items-end justify-between gap-3">
        <p className="font-display text-xs uppercase tracking-[0.14em] text-navy">
          {copy.greeting} {firstName}
        </p>
        <p className="text-sm text-muted">
          {lifts.total != null ? `${copy.totalLabel} ${lifts.total}` : null}
          {` · ${sessionsThisWeek} ${copy.weekSessions}`}
        </p>
      </div>

      <AdherentTrainingCalendar slots={trainingCalendar} />

      <section>
        <h2 className="font-display text-xs uppercase tracking-[0.14em] text-navy">
          {copy.myMaxes}
        </h2>
        {maxesWithValue.length === 0 ? (
          <p className="mt-3 text-sm text-muted">{copy.noMax}</p>
        ) : (
          <ul className="mt-3 grid grid-cols-2 gap-2">
            {maxesWithValue.slice(0, 8).map((item) => (
              <li
                key={item.exercise}
                className="rounded-2xl border border-border bg-surface px-3 py-3"
              >
                <p className="truncate text-xs text-muted">
                  {exerciseLabels[item.exercise]}
                </p>
                <p className="mt-1 font-display text-2xl tabular-nums text-ink">
                  {item.bestKg}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="mb-3 font-display text-xs uppercase tracking-[0.14em] text-navy">
          {copy.offProgram}
        </h2>
        <SessionLogForm />
      </section>

      <section>
        <h2 className="font-display text-xs uppercase tracking-[0.14em] text-navy">
          {dashboardCopy.sessions}
        </h2>
        {sessions.length === 0 ? (
          <p className="mt-3 text-sm text-muted">{dashboardCopy.noSessions}</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {sessions.map((session) => (
              <li
                key={session.id}
                className="rounded-2xl border border-border bg-surface px-4 py-3"
              >
                <p className="text-sm font-medium text-ink">
                  {formatDate(session.date)}
                </p>
                <p className="mt-1 text-sm text-muted">
                  {session.sets
                    .map(
                      (set) =>
                        `${exerciseLabels[set.exercise]} ${set.weightKg} kg`,
                    )
                    .join(" · ")}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
