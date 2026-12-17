"use client";

import Link from "next/link";
import { useActionState, useMemo, useState } from "react";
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
import {
  formatEligibilityHint,
  getCompetitionEligibilityIssues,
} from "@/lib/competitions/eligibility";

type AthleteOption = {
  id: string;
  name: string;
  weightCategory: string | null;
  ffhmLicence: string | null;
  healthAttestationExpiresAt: Date | null;
  membershipExpiresAt: Date | null;
  membershipPaid?: boolean | null;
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
  const [userId, setUserId] = useState(athletes[0]?.id ?? "");
  const copy = dashboardCopy.competitionForm;
  const pageCopy = dashboardCopy.competitionsPage;
  const competitionDate = useMemo(
    () => new Date(`${meet.date}T12:00:00`),
    [meet.date],
  );

  const selected = athletes.find((athlete) => athlete.id === userId) ?? null;
  const issues = selected
    ? getCompetitionEligibilityIssues(selected, competitionDate)
    : [];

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

      {selected ? (
        <div
          className={`rounded-xl px-3 py-3 text-sm ${
            issues.length > 0
              ? "bg-red-50 text-red-700"
              : "bg-navy/10 text-navy"
          }`}
        >
          {issues.length === 0 ? (
            <p>{pageCopy.eligibilityOk}</p>
          ) : (
            <div className="flex flex-col gap-2">
              <p>
                {formatEligibilityHint(issues, competitionDate, selected)}
              </p>
              <Link
                href={`/dashboard/coach/adherents/${selected.id}/edit`}
                className="inline-flex h-11 items-center font-medium underline-offset-2 hover:underline"
              >
                {pageCopy.eligibilityFix}
              </Link>
            </div>
          )}
        </div>
      ) : null}

      <div className="grid grid-cols-2 gap-3">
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
            className={`${fieldClass} rounded-xl text-base`}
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
        disabled={pending || issues.length > 0}
        className={`${submitClass} rounded-xl`}
      >
        {pending ? copy.saving : copy.register}
      </button>
    </form>
  );
}
