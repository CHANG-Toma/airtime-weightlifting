"use client";

import { useActionState } from "react";
import {
  registerNearbyCompetitionEntry,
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

export function NearbyRegisterForm({
  meet,
  athletes,
}: {
  meet: {
    name: string;
    date: string;
    location: string;
  };
  athletes: AthleteOption[];
}) {
  const [state, action, pending] = useActionState(
    registerNearbyCompetitionEntry,
    initialState,
  );
  const copy = dashboardCopy.competitionForm;
  const pageCopy = dashboardCopy.competitionsPage;

  if (athletes.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-border px-3 py-4 text-center text-sm text-muted">
        {pageCopy.nearbyNoAthletes}
      </p>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="name" value={meet.name} />
      <input type="hidden" name="date" value={meet.date} />
      <input type="hidden" name="location" value={meet.location} />

      <div>
        <p className="text-sm font-medium text-ink">
          {pageCopy.nearbyRegisterTitle}
        </p>
        <p className="mt-1 text-xs text-muted">{pageCopy.nearbyRegisterHint}</p>
      </div>

      <label className="block">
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

      <div className="grid grid-cols-2 gap-3">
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
            className={`${fieldClass} text-base`}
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

      <button type="submit" disabled={pending} className={submitClass}>
        {pending ? copy.saving : copy.register}
      </button>
    </form>
  );
}
