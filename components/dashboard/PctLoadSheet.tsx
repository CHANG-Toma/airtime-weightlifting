"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { Exercise } from "@prisma/client";
import { dashboardCopy } from "@/components/dashboard/copy";
import { labelExercise } from "@/lib/data/dashboard";
import { targetFromPct } from "@/lib/training/prescribe";

const PCT_CHIPS = [50, 60, 65, 70, 75, 80, 85, 90, 95, 100] as const;

const DEFAULT_EXERCISES: Exercise[] = [
  Exercise.SNATCH,
  Exercise.CLEAN_AND_JERK,
  Exercise.FRONT_SQUAT,
  Exercise.BACK_SQUAT,
];

type PctLoadSheetProps = {
  maxByExercise: Partial<Record<Exercise, number | null>>;
  exercises?: Exercise[];
};

export function PctLoadSheet({
  maxByExercise,
  exercises = DEFAULT_EXERCISES,
}: PctLoadSheetProps) {
  const copy = dashboardCopy.pctSheet;
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const [exercise, setExercise] = useState<Exercise>(
    () => exercises[0] ?? Exercise.SNATCH,
  );
  const recordMax = maxByExercise[exercise];
  const [manualMaxKg, setManualMaxKg] = useState<number | null>(null);
  const [seenExercise, setSeenExercise] = useState(exercise);
  if (exercise !== seenExercise) {
    setSeenExercise(exercise);
    setManualMaxKg(null);
  }
  const maxKg =
    manualMaxKg ??
    (recordMax != null && recordMax > 0 ? recordMax : 60);
  const [pct, setPct] = useState(80);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const targetKg = useMemo(
    () => targetFromPct(maxKg > 0 ? maxKg : null, pct),
    [maxKg, pct],
  );

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-11 items-center justify-center rounded-xl bg-navy px-3 text-sm font-medium text-white"
      >
        {copy.open}
      </button>

      {open ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
          <button
            type="button"
            aria-label={copy.close}
            className="absolute inset-0 bg-ink/40"
            onClick={() => setOpen(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="relative z-10 flex max-h-[88dvh] w-full max-w-lg flex-col rounded-t-3xl border border-border bg-surface p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:rounded-3xl"
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2
                  id={titleId}
                  className="font-display text-xl uppercase tracking-tight text-ink"
                >
                  {copy.title}
                </h2>
                <p className="mt-1 text-sm text-muted">{copy.support}</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="inline-flex h-11 shrink-0 items-center rounded-xl border border-border px-3 text-sm font-medium text-ink"
              >
                {copy.close}
              </button>
            </div>

            <div className="flex flex-col gap-4 overflow-y-auto">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-muted">
                  {copy.exercise}
                </span>
                <select
                  className="h-12 rounded-xl border border-border bg-background px-3 text-base text-ink"
                  value={exercise}
                  onChange={(event) =>
                    setExercise(event.target.value as Exercise)
                  }
                >
                  {exercises.map((item) => (
                    <option key={item} value={item}>
                      {labelExercise(item)}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-muted">{copy.max}</span>
                <input
                  type="number"
                  inputMode="decimal"
                  min={1}
                  step={0.5}
                  value={maxKg ?? ""}
                  onChange={(event) =>
                    setManualMaxKg(Number(event.target.value))
                  }
                  className="h-12 rounded-xl border border-border bg-background px-3 text-base text-ink"
                />
              </label>

              <div>
                <p className="mb-2 text-xs font-medium text-muted">{copy.pct}</p>
                <ul className="grid grid-cols-5 gap-2">
                  {PCT_CHIPS.map((value) => {
                    const active = pct === value;
                    return (
                      <li key={value}>
                        <button
                          type="button"
                          onClick={() => setPct(value)}
                          className={`inline-flex h-11 w-full items-center justify-center rounded-xl text-sm font-medium ${
                            active
                              ? "bg-navy text-white"
                              : "border border-border bg-background text-ink"
                          }`}
                        >
                          {value}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="rounded-2xl bg-navy px-5 py-5 text-white">
                <p className="text-xs font-medium text-white/70">
                  {copy.result}
                </p>
                <p className="mt-2 font-display text-5xl tracking-tight">
                  {targetKg != null ? targetKg : "—"}
                  {targetKg != null ? (
                    <span className="ml-2 text-lg text-white/70">{copy.kg}</span>
                  ) : null}
                </p>
                <p className="mt-2 text-sm text-white/80">
                  {pct}% · {labelExercise(exercise)}
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
