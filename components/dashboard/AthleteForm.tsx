"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useActionState, useState } from "react";
import {
  createAthlete,
  updateAthlete,
  type AthleteActionState,
} from "@/app/actions/athletes";
import { dashboardCopy } from "@/components/dashboard/copy";
import {
  fieldClass,
  labelClass,
  secondaryClass,
  submitClass,
} from "@/components/dashboard/forms";
import {
  formatDateInputFr,
  toDateInputValue,
} from "@/lib/validation/forms";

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
  membershipPaid?: boolean;
  bodyWeightKg?: number | null;
};

const initialState: AthleteActionState = { ok: false, message: "" };

const athleteFieldClass = `${fieldClass} rounded-xl`;

function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="font-display text-sm uppercase tracking-[0.12em] text-navy">
        {title}
      </h2>
      <div className="grid items-start gap-3 sm:grid-cols-2">{children}</div>
    </section>
  );
}

function DateField({
  name,
  label,
  defaultValue,
}: {
  name: string;
  label: string;
  defaultValue: string;
}) {
  const copy = dashboardCopy.athleteForm;
  const [value, setValue] = useState(defaultValue);
  const fr = formatDateInputFr(value);

  return (
    <label className="block">
      <span className={labelClass}>{label}</span>
      <input
        name={name}
        type="date"
        lang="fr-FR"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        className={athleteFieldClass}
      />
      {fr ? (
        <span className="mt-1 block text-xs text-muted">
          {copy.dateAsFr} : {fr}
        </span>
      ) : null}
    </label>
  );
}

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
  const cancelHref =
    mode === "edit" && initial?.id
      ? `/dashboard/coach/adherents/${initial.id}`
      : "/dashboard/coach/adherents";

  return (
    <form
      action={formAction}
      className="flex flex-col gap-6 rounded-2xl border border-border bg-surface p-4 sm:p-5"
    >
      {mode === "edit" && initial?.id ? (
        <input type="hidden" name="userId" value={initial.id} />
      ) : null}

      <Section title={copy.sectionIdentity}>
        <label className="block sm:col-span-2">
          <span className={labelClass}>{copy.name}</span>
          <input
            name="name"
            required
            autoComplete="name"
            defaultValue={initial?.name ?? ""}
            className={athleteFieldClass}
          />
        </label>

        <label className="block sm:col-span-2">
          <span className={labelClass}>{copy.email}</span>
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            inputMode="email"
            defaultValue={initial?.email ?? ""}
            className={athleteFieldClass}
          />
        </label>

        <DateField
          name="birthDate"
          label={copy.birthDate}
          defaultValue={toDateInputValue(initial?.birthDate)}
        />

        <label className="block">
          <span className={labelClass}>{copy.guardian}</span>
          <input
            name="guardianContact"
            placeholder={copy.guardianHint}
            defaultValue={initial?.guardianContact ?? ""}
            className={athleteFieldClass}
          />
        </label>
      </Section>

      <Section title={copy.sectionClub}>
        <label className="block">
          <span className={labelClass}>{copy.licence}</span>
          <input
            name="ffhmLicence"
            defaultValue={initial?.ffhmLicence ?? ""}
            className={athleteFieldClass}
          />
        </label>

        <label className="block">
          <span className={labelClass}>{copy.category}</span>
          <input
            name="weightCategory"
            placeholder="73kg"
            defaultValue={initial?.weightCategory ?? ""}
            className={athleteFieldClass}
          />
        </label>

        <label className="block sm:col-span-2">
          <span className={labelClass}>{copy.bodyWeight}</span>
          <input
            name="bodyWeightKg"
            type="number"
            inputMode="decimal"
            step="0.1"
            min="20"
            defaultValue={initial?.bodyWeightKg ?? ""}
            className={athleteFieldClass}
          />
        </label>
      </Section>

      <Section title={copy.sectionHealth}>
        <label className="block">
          <span className={labelClass}>{copy.healthType}</span>
          <select
            name="healthAttestationType"
            defaultValue={initial?.healthAttestationType ?? "questionnaire"}
            className={athleteFieldClass}
          >
            <option value="questionnaire">
              {copy.healthTypeQuestionnaire}
            </option>
            <option value="certificat">{copy.healthTypeCertificate}</option>
          </select>
        </label>

        <DateField
          name="healthAttestationExpiresAt"
          label={copy.healthExpires}
          defaultValue={toDateInputValue(initial?.healthAttestationExpiresAt)}
        />

        <DateField
          name="membershipExpiresAt"
          label={copy.membershipExpires}
          defaultValue={toDateInputValue(initial?.membershipExpiresAt)}
        />

        <label className="block">
          <span className={labelClass}>{copy.membershipPaid}</span>
          <span className="mt-1.5 flex min-h-11 items-center gap-3 rounded-xl border border-border bg-background px-3">
            <input
              type="checkbox"
              name="membershipPaid"
              defaultChecked={initial?.membershipPaid ?? false}
              className="h-5 w-5 accent-[var(--navy)]"
            />
            <span className="text-sm font-medium text-ink">
              {copy.membershipPaidYes}
            </span>
          </span>
        </label>

        <p className="sm:col-span-2 text-xs text-muted">{copy.membershipHint}</p>
      </Section>

      {state.message ? (
        <p
          className={`text-sm ${state.ok ? "text-navy" : "text-red-700"}`}
          role="status"
        >
          {state.message}
        </p>
      ) : null}

      <div className="flex flex-col gap-2 border-t border-border pt-4 sm:flex-row-reverse sm:items-center">
        <button
          type="submit"
          disabled={pending}
          className={`${submitClass} rounded-xl`}
        >
          {pending
            ? copy.saving
            : mode === "create"
              ? copy.create
              : copy.save}
        </button>
        <Link
          href={cancelHref}
          className={`${secondaryClass} w-full rounded-xl sm:w-auto`}
        >
          {copy.cancel}
        </Link>
      </div>
    </form>
  );
}
