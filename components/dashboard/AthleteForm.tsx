"use client";

import { useActionState } from "react";
import {
  createAthlete,
  updateAthlete,
  type AthleteActionState,
} from "@/app/actions/athletes";
import { dashboardCopy } from "@/components/dashboard/copy";
import {
  fieldClass,
  labelClass,
  submitClass,
} from "@/components/dashboard/forms";
import { toDateInputValue } from "@/lib/validation/forms";

type AthleteFormValues = {
  id?: string;
  name: string;
  email: string;
  birthDate?: Date | null;
  weightCategory?: string | null;
  ffhmLicence?: string | null;
  guardianContact?: string | null;
  healthAttestationType?: string | null;
  healthAttestationExpiresAt?: Date | null;
  membershipExpiresAt?: Date | null;
  bodyWeightKg?: number | null;
};

const initialState: AthleteActionState = { ok: false, message: "" };

export function AthleteForm({
  mode,
  initial,
}: {
  mode: "create" | "edit";
  initial?: AthleteFormValues;
}) {
  const action = mode === "create" ? createAthlete : updateAthlete;
  const [state, formAction, pending] = useActionState(action, initialState);
  const copy = dashboardCopy.athleteForm;

  return (
    <form action={formAction} className="border border-border bg-surface p-4 sm:p-5">
      {mode === "edit" && initial?.id ? (
        <input type="hidden" name="userId" value={initial.id} />
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block sm:col-span-2">
          <span className={labelClass}>{copy.name}</span>
          <input
            name="name"
            required
            defaultValue={initial?.name ?? ""}
            className={fieldClass}
          />
        </label>

        <label className="block sm:col-span-2">
          <span className={labelClass}>{copy.email}</span>
          <input
            name="email"
            type="email"
            required
            defaultValue={initial?.email ?? ""}
            className={fieldClass}
          />
        </label>

        <label className="block">
          <span className={labelClass}>{copy.birthDate}</span>
          <input
            name="birthDate"
            type="date"
            defaultValue={toDateInputValue(initial?.birthDate)}
            className={fieldClass}
          />
        </label>

        <label className="block">
          <span className={labelClass}>{copy.category}</span>
          <input
            name="weightCategory"
            placeholder="73kg"
            defaultValue={initial?.weightCategory ?? ""}
            className={fieldClass}
          />
        </label>

        <label className="block">
          <span className={labelClass}>{copy.licence}</span>
          <input
            name="ffhmLicence"
            defaultValue={initial?.ffhmLicence ?? ""}
            className={fieldClass}
          />
        </label>

        <label className="block">
          <span className={labelClass}>{copy.bodyWeight}</span>
          <input
            name="bodyWeightKg"
            type="number"
            inputMode="decimal"
            step="0.1"
            min="20"
            defaultValue={initial?.bodyWeightKg ?? ""}
            className={fieldClass}
          />
        </label>

        <label className="block sm:col-span-2">
          <span className={labelClass}>{copy.guardian}</span>
          <input
            name="guardianContact"
            placeholder={copy.guardianHint}
            defaultValue={initial?.guardianContact ?? ""}
            className={fieldClass}
          />
        </label>

        <label className="block">
          <span className={labelClass}>{copy.healthType}</span>
          <select
            name="healthAttestationType"
            defaultValue={initial?.healthAttestationType ?? "questionnaire"}
            className={fieldClass}
          >
            <option value="questionnaire">questionnaire</option>
            <option value="certificat">certificat</option>
          </select>
        </label>

        <label className="block">
          <span className={labelClass}>{copy.healthExpires}</span>
          <input
            name="healthAttestationExpiresAt"
            type="date"
            defaultValue={toDateInputValue(initial?.healthAttestationExpiresAt)}
            className={fieldClass}
          />
        </label>

        <label className="block sm:col-span-2">
          <span className={labelClass}>{copy.membershipExpires}</span>
          <input
            name="membershipExpiresAt"
            type="date"
            defaultValue={toDateInputValue(initial?.membershipExpiresAt)}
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

      <div className="mt-4">
        <button type="submit" disabled={pending} className={submitClass}>
          {pending
            ? copy.saving
            : mode === "create"
              ? copy.create
              : copy.save}
        </button>
      </div>
    </form>
  );
}
