"use client";

import { useActionState } from "react";
import {
  scoreWorkoutBlock,
  type ActionState,
} from "@/app/actions/sessions";
import { dashboardCopy } from "@/components/dashboard/copy";
import { fieldClass } from "@/components/dashboard/forms";

const initialState: ActionState = { ok: false, message: "" };

export function ScoreWorkoutBlockForm({
  workoutBlockId,
  defaultWeightKg,
  scoredKg,
  tone = "light",
}: {
  workoutBlockId: string;
  defaultWeightKg: number | null;
  scoredKg: number | null;
  tone?: "light" | "dark";
}) {
  const copy = dashboardCopy.adherent;
  const [state, action, pending] = useActionState(
    scoreWorkoutBlock,
    initialState,
  );

  return (
    <form
      action={action}
      className="mt-2 flex flex-wrap items-end gap-2 touch-manipulation"
      onClick={(event) => event.stopPropagation()}
      onPointerDown={(event) => event.stopPropagation()}
    >
      <input type="hidden" name="workoutBlockId" value={workoutBlockId} />
      <label className="min-w-0 flex-1">
        <span className="sr-only">{dashboardCopy.sessionForm.weight}</span>
        <input
          name="weightKg"
          type="number"
          inputMode="decimal"
          step="0.5"
          min="1"
          required
          defaultValue={scoredKg ?? defaultWeightKg ?? undefined}
          placeholder="kg"
          className={`${fieldClass} h-12 rounded-xl text-center font-display text-lg ${
            tone === "dark"
              ? "border-white/25 bg-white/10 text-white placeholder:text-white/40"
              : ""
          }`}
        />
      </label>
      <button
        type="submit"
        disabled={pending}
        className={`inline-flex h-12 min-w-20 cursor-pointer items-center justify-center rounded-full px-4 text-sm font-medium disabled:opacity-60 ${
          tone === "dark"
            ? "bg-white text-navy hover:bg-white/90"
            : "bg-navy text-white hover:bg-navy-soft"
        }`}
      >
        {pending
          ? copy.scoring
          : scoredKg != null
            ? copy.scoreDone
            : copy.score}
      </button>
      {state.message ? (
        <p
          className={`w-full text-sm ${state.ok ? "text-navy" : "text-red-700"}`}
          role="status"
        >
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
