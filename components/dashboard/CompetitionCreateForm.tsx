"use client";

import { useActionState } from "react";
import {
  createCompetition,
  type CompetitionActionState,
} from "@/app/actions/competitions";
import { dashboardCopy } from "@/components/dashboard/copy";
import {
  fieldClass,
  labelClass,
  submitClass,
} from "@/components/dashboard/forms";

const initialState: CompetitionActionState = { ok: false, message: "" };

export function CompetitionCreateForm() {
  const [state, action, pending] = useActionState(
    createCompetition,
    initialState,
  );
  const copy = dashboardCopy.competitionForm;

  return (
    <form action={action} className="border border-border bg-surface p-4">
      <h3 className="font-display text-xs uppercase tracking-[0.14em] text-navy">
        {copy.createTitle}
      </h3>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <label className="block sm:col-span-2">
          <span className={labelClass}>{copy.name}</span>
          <input name="name" required className={fieldClass} />
        </label>
        <label className="block">
          <span className={labelClass}>{copy.date}</span>
          <input name="date" type="date" required className={fieldClass} />
        </label>
        <label className="block sm:col-span-2">
          <span className={labelClass}>{copy.location}</span>
          <input name="location" className={fieldClass} />
        </label>
        <label className="block">
          <span className={labelClass}>{copy.entryDeadline}</span>
          <input name="entryDeadline" type="date" className={fieldClass} />
        </label>
      </div>
      <p className="mt-2 text-xs text-muted">{copy.entryDeadlineHint}</p>
      {state.message ? (
        <p className="mt-3 text-sm text-red-700" role="status">
          {state.message}
        </p>
      ) : null}
      <div className="mt-3">
        <button type="submit" disabled={pending} className={submitClass}>
          {pending ? copy.saving : copy.create}
        </button>
      </div>
    </form>
  );
}
