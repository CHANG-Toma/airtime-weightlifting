import { CoachFfhmCategories } from "@/components/dashboard/CoachFfhmCategories";
import { dashboardCopy } from "@/components/dashboard/copy";
import { formatDate, formatKg } from "@/components/dashboard/format";
import { requireCoachSession } from "@/lib/auth/coach";
import { getPublicResultsPreview } from "@/lib/data/dashboard";
import { getFfhmCategoriesReference } from "@/lib/data/ffhm-reference";

export const instant = false;

export const metadata = {
  title: dashboardCopy.nav.imports,
  robots: { index: false, follow: false },
};

export default async function ImportsPage() {
  await requireCoachSession();
  const [data, categories] = await Promise.all([
    getPublicResultsPreview(),
    getFfhmCategoriesReference(),
  ]);
  const copy = dashboardCopy.importsPage;

  return (
    <div className="flex flex-col gap-8 animate-rise">
      <div>
        <h1 className="font-display text-2xl uppercase tracking-tight text-ink">
          {dashboardCopy.nav.imports}
        </h1>
        <p className="mt-1 text-sm text-muted">{copy.support}</p>
      </div>

      <CoachFfhmCategories data={categories} />

      <section className="flex flex-col gap-4">
        <div>
          <h2 className="font-display text-xl uppercase tracking-tight text-ink">
            {copy.resultsTitle}
          </h2>
          <p className="mt-1 text-sm text-muted">{copy.resultsRule}</p>
        </div>

        <ul className="grid grid-cols-2 gap-2">
          <li className="rounded-2xl border border-border bg-surface p-4">
            <p className="text-xs text-muted">{copy.resultsImported}</p>
            <p className="mt-1 font-display text-3xl text-ink">{data.count}</p>
          </li>
          <li className="rounded-2xl border border-border bg-surface p-4">
            <p className="text-xs text-muted">{copy.resultsMatched}</p>
            <p className="mt-1 font-display text-3xl text-ink">
              {data.matched}
            </p>
          </li>
        </ul>

        <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
          {data.latest.map((row) => (
            <li
              key={row.id}
              className="flex items-baseline justify-between gap-3 px-4 py-3"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-ink">
                  {row.athleteAlias}
                </p>
                <p className="truncate text-xs text-muted">
                  {row.federation} / {row.meetName} / {formatDate(row.meetDate)}
                </p>
              </div>
              <p className="shrink-0 font-display text-sm text-ink">
                {formatKg(row.totalKg)}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
