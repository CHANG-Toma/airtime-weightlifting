import { AdherentTrainingCalendar } from "@/components/dashboard/AdherentTrainingCalendar";
import { dashboardCopy } from "@/components/dashboard/copy";
import type { getAdherentDashboard } from "@/lib/data/dashboard";

type Data = Awaited<ReturnType<typeof getAdherentDashboard>>;

export function AdherentDashboard({ data }: { data: Data }) {
  const { lifts, sessionsThisWeek, trainingCalendar } = data;
  const copy = dashboardCopy.adherent;

  return (
    <div className="flex flex-col gap-5 animate-rise">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="font-display text-xs uppercase tracking-[0.14em] text-navy">
            {copy.todayLog}
          </p>
          <p className="mt-1 text-sm text-muted">
            {sessionsThisWeek} {copy.weekSessions}
          </p>
        </div>
        {lifts.total != null ? (
          <p className="shrink-0 text-right">
            <span className="block text-xs text-muted">{copy.totalLabel}</span>
            <span className="font-display text-2xl tabular-nums text-ink">
              {lifts.total}
              <span className="ml-1 text-sm text-muted">{copy.kg}</span>
            </span>
          </p>
        ) : null}
      </div>

      <AdherentTrainingCalendar slots={trainingCalendar} />
    </div>
  );
}
