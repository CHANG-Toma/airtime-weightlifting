"use client";

import { Exercise } from "@prisma/client";
import { useActionState, useState } from "react";
import {
  logSessionSet,
  type ActionState,
} from "@/app/actions/sessions";
import { dashboardCopy } from "@/components/dashboard/copy";
import { fieldClass, submitClass } from "@/components/dashboard/forms";
import { exerciseLabels } from "@/lib/data/dashboard";

const initialState: ActionState = { ok: false, message: "" };

const exercises: Exercise[] = [
  Exercise.SNATCH,
  Exercise.CLEAN_AND_JERK,
  Exercise.FRONT_SQUAT,
  Exercise.BACK_SQUAT,
];

export function SessionLogForm() {
  const [state, action, pending] = useActionState(logSessionSet, initialState);
  const [exercise, setExercise] = useState<Exercise>(Exercise.SNATCH);

  return (
    <form
      action={action}
      className="overflow-hidden rounded-2xl border border-border bg-surface shadow-[0_10px_40px_-24px_rgba(26,43,74,0.45)]"
    >
      <div className="border-b border-border px-4 py-3">
        <h2 className="font-display text-sm uppercase tracking-[0.12em] text-navy">
          {dashboardCopy.sessionForm.title}
        </h2>
        <p className="mt-0.5 text-sm text-muted">
          {dashboardCopy.sessionForm.support}
        </p>
      </div>

      <div className="space-y-4 p-4">
        <input type="hidden" name="exercise" value={exercise} />

        <div>
          <p className="mb-2 text-sm text-muted">
            {dashboardCopy.sessionForm.exercise}
          </p>
          <div className="grid grid-cols-2 gap-2">
            {exercises.map((item) => {
              const active = exercise === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setExercise(item)}
                  className={`min-h-11 rounded-xl px-3 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy ${
                    active
                      ? "bg-navy text-white"
                      : "bg-background text-ink hover:border-navy"
                  }`}
                >
                  {exerciseLabels[item]}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <label className="block">
            <span className="text-sm text-muted">
              {dashboardCopy.sessionForm.weight}
            </span>
            <input
              name="weightKg"
              type="number"
              inputMode="decimal"
              step="0.5"
              min="1"
              required
              placeholder="60"
              className={`${fieldClass} rounded-xl text-center font-display text-xl`}
            />
          </label>
          <label className="block">
            <span className="text-sm text-muted">
              {dashboardCopy.sessionForm.reps}
            </span>
            <input
              name="reps"
              type="number"
              inputMode="numeric"
              min="1"
              max="50"
              required
              defaultValue={2}
              className={`${fieldClass} rounded-xl text-center font-display text-xl`}
            />
          </label>
          <label className="block">
            <span className="text-sm text-muted">
              {dashboardCopy.sessionForm.sets}
            </span>
            <input
              name="sets"
              type="number"
              inputMode="numeric"
              min="1"
              max="20"
              required
              defaultValue={3}
              className={`${fieldClass} rounded-xl text-center font-display text-xl`}
            />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <label className="block">
            <span className="text-sm text-muted">
              {dashboardCopy.adherent.bodyWeight}
            </span>
            <input
              name="bodyWeightKg"
              type="number"
              inputMode="decimal"
              step="0.1"
              min="20"
              placeholder="58"
              className={`${fieldClass} rounded-xl`}
            />
          </label>
          <label className="block">
            <span className="text-sm text-muted">
              {dashboardCopy.sessionForm.notes}
            </span>
            <input
              name="notes"
              type="text"
              maxLength={200}
              placeholder={dashboardCopy.sessionForm.notesPlaceholder}
              className={`${fieldClass} rounded-xl`}
            />
          </label>
        </div>

        {state.message ? (
          <p
            className={`text-sm ${state.ok ? "text-navy" : "text-red-700"}`}
            role="status"
          >
            {state.message}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={pending}
          className={`${submitClass} w-full rounded-xl`}
        >
          {pending
            ? dashboardCopy.sessionForm.saving
            : dashboardCopy.sessionForm.submit}
        </button>
      </div>
    </form>
  );
}
