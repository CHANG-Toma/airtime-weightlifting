"use client";

import { useState } from "react";
import { MaxRecordForm } from "@/components/dashboard/MaxRecordForm";
import { dashboardCopy } from "@/components/dashboard/copy";
import {
  adherentMaxCategories,
  type AdherentMaxCategory,
} from "@/lib/data/dashboard";
import type { getAdherentDashboard } from "@/lib/data/dashboard";
import type { Exercise } from "@prisma/client";

type Data = Awaited<ReturnType<typeof getAdherentDashboard>>;

const categoryOrder: AdherentMaxCategory[] = [
  "force",
  "snatch",
  "clean",
  "jerk",
];

export function AdherentMax({ data }: { data: Data }) {
  const { lifts, movementStats } = data;
  const copy = dashboardCopy.adherent;
  const [category, setCategory] = useState<AdherentMaxCategory>("force");

  const bestByExercise = new Map<Exercise, number | null>(
    movementStats.map((item) => [item.exercise, item.bestKg]),
  );

  const exercises = adherentMaxCategories[category];

  return (
    <div className="flex flex-col gap-5 animate-rise">
      <section className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-display text-2xl uppercase tracking-tight text-ink">
            {copy.maxPageTitle}
          </h1>
          <p className="mt-1 text-sm text-muted">{copy.maxPageSupport}</p>
        </div>
        {lifts.total != null ? (
          <div className="shrink-0 rounded-2xl border border-border bg-surface px-3 py-2 text-right">
            <p className="text-xs text-muted">{copy.totalLabel}</p>
            <p className="font-display text-2xl tabular-nums leading-none text-navy">
              {lifts.total}
              <span className="ml-1 text-xs text-muted">{copy.kg}</span>
            </p>
          </div>
        ) : null}
      </section>

      <div
        role="tablist"
        aria-label={copy.maxPageTitle}
        className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {categoryOrder.map((key) => {
          const active = key === category;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setCategory(key)}
              className={`inline-flex h-11 shrink-0 cursor-pointer touch-manipulation items-center rounded-full px-4 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy ${
                active
                  ? "bg-navy text-white"
                  : "border border-border bg-surface text-ink hover:border-navy hover:text-navy"
              }`}
            >
              {copy.maxCategories[key]}
            </button>
          );
        })}
      </div>

      {lifts.total == null && exercises.every((ex) => !bestByExercise.get(ex)) ? (
        <p className="text-sm text-muted">{copy.noMax}</p>
      ) : null}

      <ul className="grid grid-cols-2 gap-2.5">
        {exercises.map((exercise) => (
          <MaxRecordForm
            key={`${category}-${exercise}`}
            exercise={exercise}
            bestKg={bestByExercise.get(exercise) ?? null}
          />
        ))}
      </ul>
    </div>
  );
}
