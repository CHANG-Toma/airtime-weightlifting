import Link from "next/link";
import { dashboardCopy } from "@/components/dashboard/copy";
import { formatDate, formatKg } from "@/components/dashboard/format";
import { requireCoachSession } from "@/lib/auth/coach";
import { getGroupBoard } from "@/lib/data/dashboard";

export const instant = false;

export const metadata = {
  title: dashboardCopy.groupPage.title,
  robots: { index: false, follow: false },
};

export default async function GroupBoardPage() {
  await requireCoachSession();
  const group = await getGroupBoard();
  const copy = dashboardCopy.groupPage;
  const overview = dashboardCopy.overview;

  return (
    <div className="flex flex-col gap-4 animate-rise">
      <div>
        <h1 className="font-display text-2xl uppercase tracking-tight text-ink">
          {copy.title}
        </h1>
        <p className="mt-1 text-sm text-muted">{copy.support}</p>
      </div>

      <div className="-mx-4 overflow-x-auto sm:mx-0">
        <table className="w-full min-w-[40rem] border-collapse text-left text-sm">
          <thead className="bg-surface">
            <tr className="border-y border-border">
              <th className="px-3 py-3 font-display text-[0.7rem] uppercase tracking-[0.1em] text-muted">
                {overview.tableAthlete}
              </th>
              <th className="px-2 py-3 font-display text-[0.7rem] uppercase tracking-[0.1em] text-muted">
                {overview.tableCategory}
              </th>
              <th className="px-2 py-3 text-right font-display text-[0.7rem] uppercase tracking-[0.1em] text-muted">
                {overview.tableBodyWeight}
              </th>
              <th className="px-2 py-3 text-right font-display text-[0.7rem] uppercase tracking-[0.1em] text-muted">
                {overview.tableSnatch}
              </th>
              <th className="px-2 py-3 text-right font-display text-[0.7rem] uppercase tracking-[0.1em] text-muted">
                {overview.tableCleanJerk}
              </th>
              <th className="px-2 py-3 text-right font-display text-[0.7rem] uppercase tracking-[0.1em] text-muted">
                {overview.tableTotal}
              </th>
              <th className="px-3 py-3 text-right font-display text-[0.7rem] uppercase tracking-[0.1em] text-muted">
                {overview.tablePresence}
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
                      {overview.minor}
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
                    ? overview.present
                    : overview.absent}
                  {athlete.lastSessionAt
                    ? ` / ${formatDate(athlete.lastSessionAt)}`
                    : ""}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
