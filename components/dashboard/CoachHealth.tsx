import { dashboardCopy } from "@/components/dashboard/copy";
import { formatDate } from "@/components/dashboard/format";
import type { getCoachHealth } from "@/lib/data/dashboard";

type Data = Awaited<ReturnType<typeof getCoachHealth>>;
type Row = Data[number];

function StatusText({ row }: { row: Row }) {
  const issues: string[] = [];
  if (row.healthUrgent) issues.push(dashboardCopy.healthPage.attestation);
  if (row.membershipUrgent) issues.push(dashboardCopy.healthPage.membership);

  if (issues.length === 0) {
    return (
      <span className="text-xs text-muted">{dashboardCopy.healthPage.ok}</span>
    );
  }

  return (
    <span className="inline-flex h-7 items-center bg-navy px-2 text-xs font-medium text-white">
      {dashboardCopy.healthPage.soon}
      {issues.length === 1 ? ` ${issues[0].toLowerCase()}` : ""}
    </span>
  );
}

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

      {/* Mobile */}
      <ul className="divide-y divide-border border border-border bg-surface md:hidden">
        {sorted.map((row) => (
          <li key={row.id} className="p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-ink">{row.name}</p>
                {row.guardianContact ? (
                  <p className="mt-0.5 truncate text-xs text-muted">
                    {row.guardianContact}
                  </p>
                ) : null}
              </div>
              <StatusText row={row} />
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-3">
              <div className="min-w-0">
                <dt className="text-xs text-muted">
                  {dashboardCopy.healthPage.attestation}
                </dt>
                <dd
                  className={`mt-0.5 truncate text-sm ${
                    row.healthUrgent ? "font-medium text-ink" : "text-ink"
                  }`}
                >
                  {row.healthExpiresAt ? formatDate(row.healthExpiresAt) : "-"}
                </dd>
                {row.healthAttestationType ? (
                  <dd className="truncate text-xs text-muted">
                    {row.healthAttestationType}
                  </dd>
                ) : null}
              </div>
              <div className="min-w-0">
                <dt className="text-xs text-muted">
                  {dashboardCopy.healthPage.membership}
                </dt>
                <dd
                  className={`mt-0.5 truncate text-sm ${
                    row.membershipUrgent ? "font-medium text-ink" : "text-ink"
                  }`}
                >
                  {row.membershipExpiresAt
                    ? formatDate(row.membershipExpiresAt)
                    : "-"}
                </dd>
              </div>
            </dl>
          </li>
        ))}
      </ul>

      {/* Desktop */}
      <div className="hidden overflow-x-auto border border-border md:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="bg-surface">
            <tr className="border-b border-border">
              <th className="px-4 py-3 font-display text-[0.7rem] uppercase tracking-[0.1em] text-muted">
                {dashboardCopy.overview.tableAthlete}
              </th>
              <th className="px-3 py-3 font-display text-[0.7rem] uppercase tracking-[0.1em] text-muted">
                {dashboardCopy.healthPage.attestation}
              </th>
              <th className="px-3 py-3 font-display text-[0.7rem] uppercase tracking-[0.1em] text-muted">
                {dashboardCopy.healthPage.type}
              </th>
              <th className="px-3 py-3 font-display text-[0.7rem] uppercase tracking-[0.1em] text-muted">
                {dashboardCopy.healthPage.membership}
              </th>
              <th className="px-4 py-3 text-right font-display text-[0.7rem] uppercase tracking-[0.1em] text-muted">
                Statut
              </th>
            </tr>
          </thead>
          <tbody className="bg-surface">
            {sorted.map((row) => (
              <tr
                key={row.id}
                className="border-b border-border last:border-b-0"
              >
                <td className="max-w-[12rem] px-4 py-3">
                  <p className="truncate text-ink">{row.name}</p>
                  {row.guardianContact ? (
                    <p className="mt-0.5 truncate text-xs text-muted">
                      {row.guardianContact}
                    </p>
                  ) : null}
                </td>
                <td
                  className={`whitespace-nowrap px-3 py-3 ${
                    row.healthUrgent ? "font-medium text-ink" : "text-muted"
                  }`}
                >
                  {row.healthExpiresAt ? formatDate(row.healthExpiresAt) : "-"}
                </td>
                <td className="whitespace-nowrap px-3 py-3 text-muted">
                  {row.healthAttestationType ?? "-"}
                </td>
                <td
                  className={`whitespace-nowrap px-3 py-3 ${
                    row.membershipUrgent ? "font-medium text-ink" : "text-muted"
                  }`}
                >
                  {row.membershipExpiresAt
                    ? formatDate(row.membershipExpiresAt)
                    : "-"}
                </td>
                <td className="px-4 py-3 text-right">
                  <StatusText row={row} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
