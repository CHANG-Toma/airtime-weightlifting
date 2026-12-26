"use client";

import { Exercise } from "@prisma/client";
import { useActionState, useEffect, useRef } from "react";
import {
  addWorkoutBlock,
  type TrainingActionState,
} from "@/app/actions/training";
import { dashboardCopy } from "@/components/dashboard/copy";
import { fieldClass, submitClass } from "@/components/dashboard/forms";
import { exerciseLabels, trackedExercises } from "@/lib/data/dashboard";

const initialState: TrainingActionState = { ok: false, message: "" };

export function WorkoutBlockForm({ slotId }: { slotId: string }) {
  const copy = dashboardCopy.trainingPage;
  const [state, action, pending] = useActionState(addWorkoutBlock, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state]);

  return (
    <form
      ref={formRef}
      action={action}
      className="mt-3 space-y-3 rounded-xl border border-dashed border-border p-3"
    >
      <input type="hidden" name="slotId" value={slotId} />
      <p className="text-xs tracking-[0.14em] text-muted uppercase">
        {copy.addBlock}
      </p>
      <label className="block">
        <span className="sr-only">{dashboardCopy.sessionForm.exercise}</span>
        <select
          name="exercise"
          required
          defaultValue={Exercise.SNATCH}
          className={`${fieldClass} h-11 rounded-xl text-base`}
        >
          {trackedExercises.map((exercise) => (
            <option key={exercise} value={exercise}>
              {exerciseLabels[exercise]}
            </option>
          ))}
        </select>
      </label>
      <div className="grid grid-cols-3 gap-2">
        <label className="block">
          <span className="text-xs text-muted">{copy.pctOfMax}</span>
          <input
            name="pctOfMax"
            type="number"
            inputMode="decimal"
            min="1"
            max="120"
            step="1"
            required
            defaultValue={70}
            className={`${fieldClass} h-11 rounded-xl text-center text-base`}
          />
        </label>
        <label className="block">
          <span className="text-xs text-muted">{copy.sets}</span>
          <input
            name="sets"
            type="number"
            inputMode="numeric"
            min="1"
            max="20"
            required
            defaultValue={3}
            className={`${fieldClass} h-11 rounded-xl text-center text-base`}
          />
        </label>
        <label className="block">
          <span className="text-xs text-muted">{copy.reps}</span>
          <input
            name="reps"
            type="number"
            inputMode="numeric"
            min="1"
            max="50"
            required
            defaultValue={2}
            className={`${fieldClass} h-11 rounded-xl text-center text-base`}
          />
        </label>
      </div>
      <label className="block">
        <span className="text-xs text-muted">{copy.tip}</span>
        <input
          name="coachingTip"
          type="text"
          placeholder={copy.tipPlaceholder}
          className={`${fieldClass} h-11 rounded-xl text-base`}
        />
      </label>
      {state.message ? (
        <p
          className={`text-sm ${state.ok ? "text-navy" : "text-red-700"}`}
          role="status"
        >
          {state.message}
        </p>
      ) : null}
      <button type="submit" disabled={pending} className={submitClass}>
        {pending ? copy.saving : copy.addBlock}
      </button>
    </form>
  );
}
