import { dashboardCopy } from "@/components/dashboard/copy";
import { exerciseLabels } from "@/lib/data/dashboard";
import type { getCoachDashboard } from "@/lib/data/dashboard";

type Data = Awaited<ReturnType<typeof getCoachDashboard>>;

function formatDate(value: Date) {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(value);
}

export function CoachDashboard({ data }: { data: Data }) {
  const { athletes, recentSessions, alerts } = data;

  return (
    <div className="flex flex-col gap-10">
      <section>
        <h2 className="font-display text-xs uppercase tracking-[0.14em] text-navy">
          {dashboardCopy.alerts}
        </h2>
        {alerts.length === 0 ? (
          <p className="mt-4 text-sm text-muted">{dashboardCopy.noAlerts}</p>
        ) : (
          <ul className="mt-4 divide-y divide-border border-y border-border">
            {alerts.map((athlete) => (
              <li key={athlete.id} className="py-3">
                <p className="text-base text-ink">{athlete.name}</p>
                <p className="text-sm text-muted">
                  Santé expire le{" "}
                  {athlete.profile?.healthAttestationExpiresAt
                    ? formatDate(athlete.profile.healthAttestationExpiresAt)
                    : "date inconnue"}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="font-display text-xs uppercase tracking-[0.14em] text-navy">
          {dashboardCopy.group}
        </h2>
        <ul className="mt-4 divide-y divide-border border-y border-border">
          {athletes.map((athlete) => (
            <li
              key={athlete.id}
              className="flex items-baseline justify-between gap-4 py-3"
            >
              <div>
                <p className="text-base text-ink">{athlete.name}</p>
                <p className="text-sm text-muted">
                  {athlete.profile?.weightCategory ?? "Catégorie inconnue"} ·{" "}
                  {athlete.profile?.ffhmLicence ?? "Licence inconnue"}
                </p>
              </div>
              <p className="text-sm text-muted">
                {athlete.profile?.bodyWeightKg
                  ? `${athlete.profile.bodyWeightKg} kg`
                  : ""}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="font-display text-xs uppercase tracking-[0.14em] text-navy">
          {dashboardCopy.recentActivity}
        </h2>
        <ul className="mt-4 flex flex-col gap-4">
          {recentSessions.map((session) => (
            <li key={session.id} className="border-b border-border pb-4">
              <p className="font-display text-sm uppercase tracking-[0.08em] text-ink">
                {session.user.name} · {formatDate(session.date)}
              </p>
              {session.notes ? (
                <p className="mt-1 text-sm text-muted">{session.notes}</p>
              ) : null}
              <ul className="mt-2 space-y-1 text-sm text-ink">
                {session.sets.map((set) => (
                  <li key={set.id}>
                    {exerciseLabels[set.exercise]} · {set.weightKg} kg ·{" "}
                    {set.sets}×{set.reps}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
