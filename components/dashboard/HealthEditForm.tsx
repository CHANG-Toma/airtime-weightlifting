"use client";

import { useActionState } from "react";
import {
  updateAthleteHealth,
  type HealthActionState,
} from "@/app/actions/health";
import { dashboardCopy } from "@/components/dashboard/copy";
import {
  fieldClass,
  labelClass,
  submitClass,
} from "@/components/dashboard/forms";
import { toDateInputValue } from "@/lib/validation/forms";

type Props = {
  userId: string;
  name: string;
  healthAttestationType: string | null;
  healthExpiresAt: Date | null;
  membershipExpiresAt: Date | null;
  membershipPaid?: boolean;
};

const initialState: HealthActionState = { ok: false, message: "" };

export function HealthEditForm({
  userId,
  name,
  healthAttestationType,
  healthExpiresAt,
  membershipExpiresAt,
  membershipPaid = false,
}: Props) {
  const [state, action, pending] = useActionState(
    updateAthleteHealth,
    initialState,
  );
  const copy = dashboardCopy.healthForm;

  return (
    <details className="border border-border bg-surface">
      <summary className="cursor-pointer list-none px-4 py-3 text-sm font-medium text-ink marker:content-none">
        {name}
        <span className="ml-2 text-xs font-normal text-muted">{copy.edit}</span>
      </summary>
      <form action={action} className="border-t border-border px-4 py-4">
        <input type="hidden" name="userId" value={userId} />
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="block">
            <span className={labelClass}>{copy.type}</span>
            <select
              name="healthAttestationType"
              defaultValue={healthAttestationType ?? "questionnaire"}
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
              defaultValue={toDateInputValue(healthExpiresAt)}
              className={fieldClass}
            />
          </label>
          <label className="block">
            <span className={labelClass}>{copy.membershipExpires}</span>
            <input
              name="membershipExpiresAt"
              type="date"
              defaultValue={toDateInputValue(membershipExpiresAt)}
              className={fieldClass}
            />
          </label>
          <label className="flex min-h-11 items-center gap-2 sm:col-span-3">
            <input
              type="checkbox"
              name="membershipPaid"
              defaultChecked={membershipPaid}
              className="h-4 w-4"
            />
            <span className="text-sm text-ink">Cotisation payée</span>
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
            {pending ? copy.saving : copy.save}
          </button>
        </div>
      </form>
    </details>
  );
}
