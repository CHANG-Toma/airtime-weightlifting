import { CoachShell } from "@/components/dashboard/CoachShell";
import { dashboardCopy } from "@/components/dashboard/copy";
import { formatDate, formatKg } from "@/components/dashboard/format";
import { requireCoachSession, roleLabel } from "@/lib/auth/coach";
import { getPublicResultsPreview } from "@/lib/data/dashboard";

export const instant = false;

export const metadata = {
  title: dashboardCopy.nav.imports,
  robots: { index: false, follow: false },
};

export default async function ImportsPage() {
  const session = await requireCoachSession();
  const data = await getPublicResultsPreview();

  return (
    <CoachShell
      title={dashboardCopy.nav.imports}
      support="US-08: résultats publics pseudonymisés (OpenWeightlifting / FFHM). Import auto à brancher."
      userName={session.name}
      roleLabel={roleLabel(session.role)}
    >
      <div className="flex flex-col gap-6">
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <li className="border border-border bg-surface p-4">
            <p className="text-xs text-muted">Lignes importées</p>
            <p className="mt-1 font-display text-3xl text-ink">{data.count}</p>
          </li>
          <li className="border border-border bg-surface p-4">
            <p className="text-xs text-muted">Rapprochées club</p>
            <p className="mt-1 font-display text-3xl text-ink">{data.matched}</p>
          </li>
          <li className="border border-border bg-surface p-4 sm:col-span-1 col-span-2">
            <p className="text-xs text-muted">Règle</p>
            <p className="mt-1 text-sm text-ink">
              Noms externes = alias. Pas de doublon (`externalKey`).
            </p>
          </li>
        </ul>

        <ul className="divide-y divide-border border border-border bg-surface">
          {data.latest.map((row) => (
            <li
              key={row.id}
              className="flex items-baseline justify-between gap-3 px-4 py-3"
            >
              <div className="min-w-0">
                <p className="truncate text-sm text-ink">{row.athleteAlias}</p>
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
      </div>
    </CoachShell>
  );
}
