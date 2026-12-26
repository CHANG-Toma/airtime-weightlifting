import { dashboardCopy } from "@/components/dashboard/copy";
import { formatKg } from "@/components/dashboard/format";
import { computeCompetitionTotal } from "@/lib/analysis/prediction";
import { attemptBar } from "@/lib/competitions/live-attempt";

type Row = {
  id: string;
  user: { name: string };
  snatch1: number | null;
  snatch2: number | null;
  snatch3: number | null;
  cleanJerk1: number | null;
  cleanJerk2: number | null;
  cleanJerk3: number | null;
  snatch1Ok: boolean | null;
  snatch2Ok: boolean | null;
  snatch3Ok: boolean | null;
  cleanJerk1Ok: boolean | null;
  cleanJerk2Ok: boolean | null;
  cleanJerk3Ok: boolean | null;
  resultTotal: number | null;
};

function cell(
  weight: number | null,
  ok: boolean | null,
): { label: string; className: string } {
  if (weight == null) return { label: "—", className: "text-muted" };
  if (ok === true) return { label: String(weight), className: "text-emerald-700" };
  if (ok === false) return { label: String(weight), className: "text-red-600 line-through" };
  return { label: String(weight), className: "text-ink" };
}

export function SessionLiveScorecard({ entries }: { entries: Row[] }) {
  const copy = dashboardCopy.sessionPage;

  const ranked = [...entries].sort((a, b) => {
    const totalA =
      a.resultTotal ??
      computeCompetitionTotal(
        [a.snatch1, a.snatch2, a.snatch3],
        [a.cleanJerk1, a.cleanJerk2, a.cleanJerk3],
        [a.snatch1Ok, a.snatch2Ok, a.snatch3Ok],
        [a.cleanJerk1Ok, a.cleanJerk2Ok, a.cleanJerk3Ok],
      ) ??
      0;
    const totalB =
      b.resultTotal ??
      computeCompetitionTotal(
        [b.snatch1, b.snatch2, b.snatch3],
        [b.cleanJerk1, b.cleanJerk2, b.cleanJerk3],
        [b.snatch1Ok, b.snatch2Ok, b.snatch3Ok],
        [b.cleanJerk1Ok, b.cleanJerk2Ok, b.cleanJerk3Ok],
      ) ??
      0;
    return totalB - totalA;
  });

  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-surface">
      <h3 className="border-b border-border px-3 py-2 font-display text-xs uppercase tracking-[0.12em] text-navy">
        {copy.scorecardTitle}
      </h3>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[32rem] text-left text-sm">
          <thead>
            <tr className="border-b border-border text-xs uppercase tracking-[0.08em] text-muted">
              <th className="px-2 py-2 font-medium">{copy.scorecardAthlete}</th>
              <th className="px-1 py-2 text-center">A1</th>
              <th className="px-1 py-2 text-center">A2</th>
              <th className="px-1 py-2 text-center">A3</th>
              <th className="px-1 py-2 text-center">EJ1</th>
              <th className="px-1 py-2 text-center">EJ2</th>
              <th className="px-1 py-2 text-center">EJ3</th>
              <th className="px-2 py-2 text-right">{copy.total}</th>
            </tr>
          </thead>
          <tbody>
            {ranked.map((row, index) => {
              const s1 = attemptBar(row, "snatch", 1);
              const s2 = attemptBar(row, "snatch", 2);
              const s3 = attemptBar(row, "snatch", 3);
              const c1 = attemptBar(row, "cleanJerk", 1);
              const c2 = attemptBar(row, "cleanJerk", 2);
              const c3 = attemptBar(row, "cleanJerk", 3);
              const total =
                row.resultTotal ??
                computeCompetitionTotal(
                  [row.snatch1, row.snatch2, row.snatch3],
                  [row.cleanJerk1, row.cleanJerk2, row.cleanJerk3],
                  [row.snatch1Ok, row.snatch2Ok, row.snatch3Ok],
                  [row.cleanJerk1Ok, row.cleanJerk2Ok, row.cleanJerk3Ok],
                );
              const cells = [s1, s2, s3, c1, c2, c3].map((bar) =>
                cell(bar.weight, bar.ok),
              );
              return (
                <tr key={row.id} className="border-b border-border/60 last:border-0">
                  <td className="px-2 py-2">
                    <span className="text-xs text-muted">{index + 1}.</span>{" "}
                    <span className="font-medium text-ink">{row.user.name}</span>
                  </td>
                  {cells.map((item, i) => (
                    <td
                      key={i}
                      className={`px-1 py-2 text-center font-display text-base ${item.className}`}
                    >
                      {item.label}
                    </td>
                  ))}
                  <td className="px-2 py-2 text-right font-display text-lg text-ink">
                    {formatKg(total)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}