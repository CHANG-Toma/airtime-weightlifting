"use client";

import { Role } from "@prisma/client";
import { useActionState } from "react";
import {
  createUserWithActivation,
  type AdminCreateUserState,
} from "@/app/actions/admin-users";
import { adminCopy } from "@/components/admin/copy";

const initialState: AdminCreateUserState = { ok: false, message: "" };

export function CreateUserForm() {
  const [state, action, pending] = useActionState(
    createUserWithActivation,
    initialState,
  );

  return (
    <div className="grid gap-4">
      <form action={action} className="grid gap-3">
        <label className="grid gap-1.5">
          <span className="text-sm font-medium text-ink">{adminCopy.nameLabel}</span>
          <input
            type="text"
            name="name"
            required
            autoComplete="name"
            className="h-12 w-full rounded-2xl border border-border bg-white px-4 text-base text-ink outline-none transition-colors focus:border-navy"
          />
        </label>
        <label className="grid gap-1.5">
          <span className="text-sm font-medium text-ink">{adminCopy.emailLabel}</span>
          <input
            type="email"
            name="email"
            required
            autoComplete="email"
            inputMode="email"
            className="h-12 w-full rounded-2xl border border-border bg-white px-4 text-base text-ink outline-none transition-colors focus:border-navy"
          />
        </label>
        <label className="grid gap-1.5">
          <span className="text-sm font-medium text-ink">{adminCopy.roleLabel}</span>
          <select
            name="role"
            required
            defaultValue={Role.ADHERENT}
            className="h-12 w-full rounded-2xl border border-border bg-white px-4 text-base text-ink outline-none transition-colors focus:border-navy"
          >
            <option value={Role.ADHERENT}>{adminCopy.roleAdherent}</option>
            <option value={Role.COACH}>{adminCopy.roleCoach}</option>
            <option value={Role.ADMIN}>{adminCopy.roleAdmin}</option>
          </select>
        </label>
        <button
          type="submit"
          disabled={pending}
          className="mt-1 inline-flex h-12 w-full items-center justify-center rounded-2xl bg-navy text-base font-medium text-white transition-colors hover:bg-navy-soft disabled:opacity-60"
        >
          {pending ? adminCopy.submitting : adminCopy.submitLabel}
        </button>
      </form>

      {state.message ? (
        <p
          className={`text-sm ${state.ok ? "text-ink" : "text-red-700"}`}
          role="status"
        >
          {state.message}
        </p>
      ) : null}

      {state.ok && state.activationUrl ? (
        <p className="break-all text-sm text-muted">{state.activationUrl}</p>
      ) : null}
    </div>
  );
}