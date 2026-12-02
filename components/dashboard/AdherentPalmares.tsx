import { dashboardCopy } from "@/components/dashboard/copy";
import { formatDate } from "@/components/dashboard/format";
import type { getAdherentPalmares } from "@/lib/data/adherent-palmares";

type Data = Awaited<ReturnType<typeof getAdherentPalmares>>;

function CompCard({
  entry,
  showResult,
}: {
  entry: Data["upcoming"][number];
  showResult: boolean;
}) {
  const copy = dashboardCopy.adherent;

  return (
    <li className="rounded-2xl border border-border bg-surface px-4 py-3">
      <p className="text-base font-medium text-ink">{entry.name}</p>
      <p className="mt-1 text-sm text-muted">
        {formatDate(entry.date)}
        {entry.location ? ` - ${entry.location}` : ""}
      </p>
      {entry.category ? (
        <p className="mt-2 text-sm text-muted">
          {copy.palmaresCategory} {entry.category}
        </p>
      ) : null}
      {!showResult && entry.declaredTotal != null ? (
        <p className="mt-1 text-sm text-muted">
          {copy.engagement} {entry.declaredTotal} {copy.kg}
        </p>
      ) : null}
      {showResult && entry.resultTotal != null ? (
        <p className="mt-2 font-display text-xl tabular-nums text-navy">
          {entry.resultTotal}
          <span className="ml-1 text-sm text-muted">
            {copy.palmaresResult} {copy.kg}
          </span>
        </p>
      ) : null}
      {showResult &&
      entry.resultTotal == null &&
      entry.declaredTotal != null ? (
        <p className="mt-2 text-sm text-muted">
          {copy.engagement} {entry.declaredTotal} {copy.kg}
        </p>
      ) : null}
    </li>
  );
}

export function AdherentPalmares({ data }: { data: Data }) {
  const copy = dashboardCopy.adherent;

  return (
    <div className="flex flex-col gap-6 animate-rise">
      <section>
        <h1 className="font-display text-2xl uppercase tracking-tight text-ink">
          {copy.palmaresPageTitle}
        </h1>
        <p className="mt-1 text-sm text-muted">{copy.palmaresPageSupport}</p>
      </section>

      <section>
        <h2 className="font-display text-xs uppercase tracking-[0.14em] text-navy">
          {copy.palmaresUpcoming}
        </h2>
        {data.upcoming.length === 0 ? (
          <p className="mt-3 text-sm text-muted">{copy.palmaresEmptyUpcoming}</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {data.upcoming.map((entry) => (
              <CompCard key={entry.id} entry={entry} showResult={false} />
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="font-display text-xs uppercase tracking-[0.14em] text-navy">
          {copy.palmaresPast}
        </h2>
        {data.past.length === 0 ? (
          <p className="mt-3 text-sm text-muted">{copy.palmaresEmptyPast}</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {data.past.map((entry) => (
              <CompCard key={entry.id} entry={entry} showResult />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
