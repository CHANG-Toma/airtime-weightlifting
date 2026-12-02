"use client";

import { Exercise } from "@prisma/client";
import { useActionState } from "react";
import {
  updatePersonalMax,
  type RecordActionState,
} from "@/app/actions/records";
import { dashboardCopy } from "@/components/dashboard/copy";
import { fieldClass } from "@/components/dashboard/forms";
import { exerciseLabels } from "@/lib/data/dashboard";

const initialState: RecordActionState = { ok: false, message: "" };

export function MaxRecordForm({
  exercise,
  bestKg,
}: {
  exercise: Exercise;
  bestKg: number | null;
}) {
  const copy = dashboardCopy.adherent;
  const [state, action, pending] = useActionState(
    updatePersonalMax,
    initialState,
  );

  const feedback =
    state.message === "updated"
      ? copy.maxUpdated
      : state.message === "unchanged"
        ? copy.maxUnchanged
        : state.message === "invalid"
          ? copy.maxInvalid
          : null;

  return (
    <li className="rounded-2xl border border-border bg-surface px-3 py-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-xs text-muted">
            {exerciseLabels[exercise]}
          </p>
          <p className="mt-1 font-display text-2xl tabular-nums text-ink">
            {bestKg ?? "—"}
            {bestKg != null ? (
              <span className="ml-1 text-sm text-muted">{copy.kg}</span>
            ) : null}
          </p>
        </div>
      </div>

      <form action={action} className="mt-3 flex items-end gap-2">
        <input type="hidden" name="exercise" value={exercise} />
        <label className="min-w-0 flex-1">
          <span className="sr-only">{copy.kg}</span>
          <input
            name="weightKg"
            type="number"
            inputMode="decimal"
            step="0.5"
            min="1"
            required
            defaultValue={bestKg ?? undefined}
            placeholder={copy.kg}
            className={`${fieldClass} h-11 rounded-xl text-center font-display text-lg`}
          />
        </label>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-11 shrink-0 cursor-pointer items-center rounded-full bg-navy px-4 text-sm font-medium text-white hover:bg-navy-soft disabled:opacity-60"
        >
          {pending ? copy.maxUpdating : copy.maxUpdate}
        </button>
      </form>

      {feedback ? (
        <p
          className={`mt-2 text-sm ${
            state.message === "updated" ? "text-navy" : "text-muted"
          }`}
          role="status"
        >
          {feedback}
        </p>
      ) : null}
    </li>
  );
}
