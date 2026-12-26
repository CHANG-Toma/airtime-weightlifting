import { HealthEditForm } from "@/components/dashboard/HealthEditForm";
import { dashboardCopy } from "@/components/dashboard/copy";
import type { getCoachHealth } from "@/lib/data/dashboard";

type Data = Awaited<ReturnType<typeof getCoachHealth>>;

export function CoachHealth({ rows }: { rows: Data }) {
  if (rows.length === 0) {
    return <p className="text-sm text-muted">{dashboardCopy.noAthletes}</p>;
  }

  const urgentCount = rows.filter(
    (row) => row.healthUrgent || row.membershipUrgent,
  ).length;

  const sorted = [...rows].sort((a, b) => {
    const aScore = Number(a.healthUrgent) + Number(a.membershipUrgent);
    const bScore = Number(b.healthUrgent) + Number(b.membershipUrgent);
    return bScore - aScore;
  });

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted">
        {dashboardCopy.healthPage.summary(urgentCount)}
      </p>

      <ul className="flex flex-col gap-2">
        {sorted.map((row) => (
          <li key={row.id}>
            <HealthEditForm
              userId={row.id}
              name={row.name}
              healthAttestationType={row.healthAttestationType}
              healthExpiresAt={row.healthExpiresAt}
              membershipExpiresAt={row.membershipExpiresAt}
              membershipPaid={row.membershipPaid}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
