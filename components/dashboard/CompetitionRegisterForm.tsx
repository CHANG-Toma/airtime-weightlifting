"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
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
import {
  formatEligibilityHint,
  getCompetitionEligibilityIssues,
} from "@/lib/competitions/eligibility";

type AthleteOption = {
  id: string;
  name: string;
  weightCategory: string | null;
  ffhmLicence?: string | null;
  healthAttestationExpiresAt?: Date | null;
  membershipExpiresAt?: Date | null;
  membershipPaid?: boolean | null;
};

const initialState: CompetitionActionState = { ok: false, message: "" };

export function CompetitionRegisterForm({
  competitionId,
  competitionDate,
  athletes,
}: {
  competitionId: string;
  competitionDate?: Date;
  athletes: AthleteOption[];
}) {
  const [state, action, pending] = useActionState(
    registerCompetitionEntry,
    initialState,
  );
  const [userId, setUserId] = useState(athletes[0]?.id ?? "");
  const copy = dashboardCopy.competitionForm;
  const pageCopy = dashboardCopy.competitionsPage;

  const selected = athletes.find((athlete) => athlete.id === userId) ?? null;
  const issues =
    selected && competitionDate
      ? getCompetitionEligibilityIssues(selected, competitionDate)
      : [];

  if (athletes.length === 0) return null;

  return (
    <form action={action} className="bg-background px-4 py-4 sm:px-5">
      <input type="hidden" name="competitionId" value={competitionId} />
      <p className="text-xs font-medium uppercase tracking-wide text-muted">
        {copy.registerTitle}
      </p>
      <div className="mt-3 grid gap-3 sm:grid-cols-4">
        <label className="block sm:col-span-2">
          <span className={labelClass}>{copy.athlete}</span>
          <select
            name="userId"
            required
            value={userId}
            onChange={(event) => setUserId(event.target.value)}
            className={`${fieldClass} rounded-xl`}
          >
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
          <input
            name="category"
            placeholder="73kg"
            defaultValue={selected?.weightCategory ?? ""}
            className={`${fieldClass} rounded-xl`}
          />
        </label>
        <label className="block">
          <span className={labelClass}>{copy.declaredTotal}</span>
          <input
            name="declaredTotal"
            type="number"
            inputMode="decimal"
            step="1"
            min="1"
            className={`${fieldClass} rounded-xl`}
          />
        </label>
      </div>

      {selected && competitionDate && issues.length > 0 ? (
        <div className="mt-3 rounded-xl bg-red-50 px-3 py-3 text-sm text-red-700">
          <p>{formatEligibilityHint(issues, competitionDate, selected)}</p>
          <Link
            href={`/dashboard/coach/adherents/${selected.id}/edit`}
            className="mt-2 inline-flex h-11 items-center font-medium underline-offset-2 hover:underline"
          >
            {pageCopy.eligibilityFix}
          </Link>
        </div>
      ) : null}

      {state.message ? (
        <p
          className={`mt-3 text-sm ${state.ok ? "text-navy" : "text-red-700"}`}
          role="status"
        >
          {state.message}
        </p>
      ) : null}
      <div className="mt-3">
        <button
          type="submit"
          disabled={pending || issues.length > 0}
          className={`${submitClass} rounded-xl`}
        >
          {pending ? copy.saving : copy.register}
        </button>
      </div>
    </form>
  );
}
