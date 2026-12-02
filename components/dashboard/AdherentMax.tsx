import { MaxRecordForm } from "@/components/dashboard/MaxRecordForm";
import { dashboardCopy } from "@/components/dashboard/copy";
import { exerciseGroups } from "@/lib/data/dashboard";
import type { getAdherentDashboard } from "@/lib/data/dashboard";
import type { Exercise } from "@prisma/client";

type Data = Awaited<ReturnType<typeof getAdherentDashboard>>;

const editableExercises: Exercise[] = [
  ...exerciseGroups.olympic,
  ...exerciseGroups.strength,
];

export function AdherentMax({ data }: { data: Data }) {
  const { lifts, movementStats } = data;
  const copy = dashboardCopy.adherent;
  const bestByExercise = new Map(
    movementStats.map((item) => [item.exercise, item.bestKg] as const),
  );

  return (
    <div className="flex flex-col gap-6 animate-rise">
      <section>
        <h1 className="font-display text-2xl uppercase tracking-tight text-ink">
          {copy.maxPageTitle}
        </h1>
        <p className="mt-1 text-sm text-muted">{copy.maxPageSupport}</p>
        {lifts.total != null ? (
          <p className="mt-4 font-display text-4xl tabular-nums text-navy">
            {lifts.total}
            <span className="ml-2 text-base text-muted">
              {copy.totalLabel} {copy.kg}
            </span>
          </p>
        ) : (
          <p className="mt-4 text-sm text-muted">{copy.noMax}</p>
        )}
      </section>

      <ul className="grid gap-2 sm:grid-cols-2">
        {editableExercises.map((exercise) => (
          <MaxRecordForm
            key={exercise}
            exercise={exercise}
            bestKg={bestByExercise.get(exercise) ?? null}
          />
        ))}
      </ul>
    </div>
  );
}
