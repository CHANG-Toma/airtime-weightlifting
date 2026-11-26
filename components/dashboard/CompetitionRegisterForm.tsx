"use client";

import { useActionState } from "react";
import {
  registerCompetitionEntry,
  type CompetitionActionState,
} from "@/app/actions/competitions";
import { dashboardCopy } from "@/components/dashboard/copy";
import {
  fieldClass,
  labelClass,
  submitClass,
} from "@/components/dashboard/forms";

type AthleteOption = {
  id: string;
  name: string;
  weightCategory: string | null;
};

const initialState: CompetitionActionState = { ok: false, message: "" };

export function CompetitionRegisterForm({
  competitionId,
  athletes,
}: {
  competitionId: string;
  athletes: AthleteOption[];
}) {
  const [state, action, pending] = useActionState(
    registerCompetitionEntry,
    initialState,
  );
  const copy = dashboardCopy.competitionForm;

  if (athletes.length === 0) return null;

  return (
    <form
      action={action}
      className="border-t border-border bg-background px-4 py-4 sm:px-5"
    >
      <input type="hidden" name="competitionId" value={competitionId} />
      <p className="text-xs font-medium uppercase tracking-wide text-muted">
        {copy.registerTitle}
      </p>
      <div className="mt-3 grid gap-3 sm:grid-cols-4">
        <label className="block sm:col-span-2">
          <span className={labelClass}>{copy.athlete}</span>
          <select name="userId" required className={fieldClass}>
            {athletes.map((athlete) => (
              <option key={athlete.id} value={athlete.id}>
                {athlete.name}
                {athlete.weightCategory ? ` (${athlete.weightCategory})` : ""}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className={labelClass}>{copy.category}</span>
          <input name="category" placeholder="73kg" className={fieldClass} />
        </label>
        <label className="block">
          <span className={labelClass}>{copy.declaredTotal}</span>
          <input
            name="declaredTotal"
            type="number"
            inputMode="decimal"
            step="1"
            min="1"
            className={fieldClass}
          />
        </label>
      </div>
      {state.message ? (
        <p
          className={`mt-3 text-sm ${state.ok ? "text-navy" : "text-red-700"}`}
          role="status"
        >
          {state.message}
        </p>
      ) : null}
      <div className="mt-3">
        <button type="submit" disabled={pending} className={submitClass}>
          {pending ? copy.saving : copy.register}
        </button>
      </div>
    </form>
  );
}
