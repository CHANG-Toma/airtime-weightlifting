"use client";

import { useActionState, useEffect } from "react";
import {
  createTrainingSlot,
  type TrainingActionState,
} from "@/app/actions/training";
import { dashboardCopy } from "@/components/dashboard/copy";
import { fieldClass, labelClass, submitClass } from "@/components/dashboard/forms";

const initialState: TrainingActionState = { ok: false, message: "" };

export function TrainingSlotForm({
  defaultCoach,
  defaultDate,
  onSuccess,
}: {
  defaultCoach: string;
  defaultDate?: string;
  onSuccess?: () => void;
}) {
  const [state, action, pending] = useActionState(
    createTrainingSlot,
    initialState,
  );
  const copy = dashboardCopy.trainingPage;

  useEffect(() => {
    if (state.ok) onSuccess?.();
  }, [state, onSuccess]);

  return (
    <form action={action} className="space-y-3">
      <label className="block">
        <span className={labelClass}>{copy.titleField}</span>
        <input
          name="title"
          defaultValue="Séance haltéro"
          required
          className={`${fieldClass} text-base`}
        />
      </label>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <label className="col-span-2 block sm:col-span-1">
          <span className={labelClass}>{copy.date}</span>
          <input
            name="date"
            type="date"
            required
            defaultValue={defaultDate}
            key={defaultDate ?? "date"}
            className={`${fieldClass} text-base`}
          />
        </label>
        <label className="block">
          <span className={labelClass}>{copy.startTime}</span>
          <input
            name="startTime"
            type="time"
            defaultValue="19:00"
            required
            className={`${fieldClass} text-base`}
          />
        </label>
        <label className="block">
          <span className={labelClass}>{copy.endTime}</span>
          <input
            name="endTime"
            type="time"
            defaultValue="20:30"
            required
            className={`${fieldClass} text-base`}
          />
        </label>
        <label className="block">
          <span className={labelClass}>{copy.capacity}</span>
          <input
            name="capacity"
            type="number"
            inputMode="numeric"
            min={1}
            max={40}
            defaultValue={10}
            className={`${fieldClass} text-base`}
          />
        </label>
      </div>

      <label className="block">
        <span className={labelClass}>{copy.coach}</span>
        <input
          name="coachName"
          defaultValue={defaultCoach}
          required
          className={`${fieldClass} text-base`}
        />
      </label>

      <label className="block">
        <span className={labelClass}>{copy.notes}</span>
        <input name="notes" className={`${fieldClass} text-base`} />
      </label>

      <label className="flex h-11 items-center gap-2 text-sm text-ink">
        <input type="checkbox" name="openToBox" className="size-4" />
        {copy.openToBox}
      </label>

      {state.message && !state.ok ? (
        <p className="text-sm text-red-700" role="status">
          {state.message}
        </p>
      ) : null}

      <button type="submit" disabled={pending} className={submitClass}>
        {pending ? copy.saving : copy.create}
      </button>
    </form>
  );
}
