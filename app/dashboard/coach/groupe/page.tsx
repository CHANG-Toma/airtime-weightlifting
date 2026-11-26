import Link from "next/link";
import { CoachShell } from "@/components/dashboard/CoachShell";
import { dashboardCopy } from "@/components/dashboard/copy";
import { formatDate, formatKg } from "@/components/dashboard/format";
import { requireCoachSession, roleLabel } from "@/lib/auth/coach";
import { getGroupBoard } from "@/lib/data/dashboard";

export const instant = false;

export const metadata = {
  title: dashboardCopy.nav.group,
  robots: { index: false, follow: false },
};

export default async function GroupBoardPage() {
  const session = await requireCoachSession();
  const group = await getGroupBoard();

  return (
    <CoachShell
      title={dashboardCopy.nav.group}
      support="US-04: records, présence et poids de corps pour préparer la séance."
      userName={session.name}
      roleLabel={roleLabel(session.role)}
    >
      <div className="overflow-x-auto border border-border">
        <table className="w-full min-w-[40rem] border-collapse text-left text-sm">
          <thead className="bg-surface">
            <tr className="border-b border-border">
              <th className="px-3 py-3 font-display text-[0.7rem] uppercase tracking-[0.1em] text-muted">
                {dashboardCopy.overview.tableAthlete}
              </th>
              <th className="px-2 py-3 font-display text-[0.7rem] uppercase tracking-[0.1em] text-muted">
                {dashboardCopy.overview.tableCategory}
              </th>
              <th className="px-2 py-3 text-right font-display text-[0.7rem] uppercase tracking-[0.1em] text-muted">
                {dashboardCopy.overview.tableBodyWeight}
              </th>
              <th className="px-2 py-3 text-right font-display text-[0.7rem] uppercase tracking-[0.1em] text-muted">
                {dashboardCopy.overview.tableSnatch}
              </th>
              <th className="px-2 py-3 text-right font-display text-[0.7rem] uppercase tracking-[0.1em] text-muted">
                {dashboardCopy.overview.tableCleanJerk}
              </th>
              <th className="px-2 py-3 text-right font-display text-[0.7rem] uppercase tracking-[0.1em] text-muted">
                {dashboardCopy.overview.tableTotal}
              </th>
              <th className="px-3 py-3 text-right font-display text-[0.7rem] uppercase tracking-[0.1em] text-muted">
                {dashboardCopy.overview.tablePresence}
              </th>
            </tr>
          </thead>
          <tbody className="bg-surface">
            {group.map((athlete) => (
              <tr
                key={athlete.id}
                className="border-b border-border last:border-b-0"
              >
                <td className="px-3 py-2.5">
                  <Link
                    href={`/dashboard/coach/adherents/${athlete.id}`}
                    className="text-ink hover:text-navy hover:underline"
                  >
                    {athlete.name}
                  </Link>
                  {athlete.isMinor ? (
                    <span className="mt-0.5 block text-xs text-muted">
                      {dashboardCopy.overview.minor}
                    </span>
                  ) : null}
                </td>
                <td className="px-2 py-2.5 text-muted">
                  {athlete.weightCategory ?? "-"}
                </td>
                <td className="px-2 py-2.5 text-right text-muted">
                  {formatKg(athlete.bodyWeightKg)}
                </td>
                <td className="px-2 py-2.5 text-right text-ink">
                  {formatKg(athlete.snatch)}
                </td>
                <td className="px-2 py-2.5 text-right text-ink">
                  {formatKg(athlete.cleanAndJerk)}
                </td>
                <td className="px-2 py-2.5 text-right font-display text-ink">
                  {formatKg(athlete.total)}
                </td>
                <td className="px-3 py-2.5 text-right text-muted">
                  {athlete.activeThisWeek
                    ? dashboardCopy.overview.present
                    : dashboardCopy.overview.absent}
                  {athlete.lastSessionAt
                    ? ` / ${formatDate(athlete.lastSessionAt)}`
                    : ""}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </CoachShell>
  );
}
