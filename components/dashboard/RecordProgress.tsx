import { Exercise } from "@prisma/client";
import { dashboardCopy } from "@/components/dashboard/copy";
import { formatDate } from "@/components/dashboard/format";
import { exerciseLabels } from "@/lib/data/dashboard";

type Point = {
  id: string;
  exercise: Exercise;
  weightKg: number;
  achievedAt: Date;
};

const tracked: Exercise[] = [
  Exercise.SNATCH,
  Exercise.CLEAN_AND_JERK,
  Exercise.FRONT_SQUAT,
  Exercise.BACK_SQUAT,
];

export function RecordProgress({ points }: { points: Point[] }) {
  if (points.length === 0) {
    return (
      <p className="text-sm text-muted">{dashboardCopy.progress.empty}</p>
    );
  }

  return (
    <div className="space-y-5">
      <h2 className="font-display text-xs uppercase tracking-[0.14em] text-navy">
        {dashboardCopy.progress.title}
      </h2>

      {tracked.map((exercise) => {
        const series = points.filter((p) => p.exercise === exercise);
        if (series.length === 0) return null;
        const max = Math.max(...series.map((p) => p.weightKg));
        const latest = series[series.length - 1];

        return (
          <div key={exercise}>
            <div className="mb-2 flex items-baseline justify-between gap-3">
              <p className="text-sm font-medium text-ink">
                {exerciseLabels[exercise]}
              </p>
              <p className="font-display text-base text-ink">
                {latest.weightKg} kg
              </p>
            </div>
            <div className="flex h-16 items-end gap-1 rounded-xl bg-background px-2 py-2">
              {series.map((point) => {
                const height = Math.max(
                  12,
                  Math.round((point.weightKg / max) * 100),
                );
                return (
                  <div
                    key={point.id}
                    className="group relative flex-1 rounded-sm bg-navy/80 transition-colors hover:bg-navy"
                    style={{ height: `${height}%` }}
                    title={`${point.weightKg} kg - ${formatDate(point.achievedAt)}`}
                  />
                );
              })}
            </div>
            <p className="mt-1.5 text-xs text-muted">
              {formatDate(series[0].achievedAt)}
              {series.length > 1
                ? ` → ${formatDate(latest.achievedAt)}`
                : ""}
            </p>
          </div>
        );
      })}
    </div>
  );
}
