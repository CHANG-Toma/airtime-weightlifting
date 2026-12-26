"use client";

import { useActionState } from "react";
import {
  acceptAthleteInvite,
  type AcceptInviteState,
} from "@/app/actions/invite";
import { activationCopy } from "@/components/auth/copy";
import { dashboardCopy } from "@/components/dashboard/copy";
import { site } from "@/lib/site";

const initialState: AcceptInviteState = { ok: false, message: "" };

export function AcceptInviteForm({
  token,
  valid,
}: {
  token: string;
  valid: boolean;
}) {
  const copy = dashboardCopy.inviteAccept;
  const [state, action, pending] = useActionState(
    acceptAthleteInvite,
    initialState,
  );

  if (!valid) {
    return (
      <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-4 px-4 py-10">
        <p className="font-display text-xs uppercase tracking-[0.14em] text-navy">
          {site.shortName}
        </p>
        <h1 className="font-display text-3xl uppercase tracking-tight text-ink">
          {copy.title}
        </h1>
        <p className="text-base text-muted">{copy.invalid}</p>
        <a
          href="/mon-espace"
          className="inline-flex h-12 items-center justify-center rounded-2xl border border-border text-sm font-medium text-navy"
        >
          {copy.back}
        </a>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-5 px-4 py-10">
      <div>
        <p className="font-display text-xs uppercase tracking-[0.14em] text-navy">
          {site.shortName}
        </p>
        <h1 className="mt-2 font-display text-3xl uppercase tracking-tight text-ink">
          {activationCopy.title}
        </h1>
        <p className="mt-2 text-base text-muted">{activationCopy.support}</p>
      </div>

      <form action={action} className="grid gap-3">
        <input type="hidden" name="token" value={token} />
        <label className="grid gap-1.5">
          <span className="text-sm font-medium text-ink">
            {activationCopy.passwordLabel}
          </span>
          <input
            type="password"
            name="password"
            autoComplete="new-password"
            required
            minLength={12}
            className="h-12 w-full rounded-2xl border border-border bg-white px-4 text-base text-ink outline-none transition-colors focus:border-navy"
          />
        </label>
        <label className="grid gap-1.5">
          <span className="text-sm font-medium text-ink">
            {activationCopy.passwordConfirmLabel}
          </span>
          <input
            type="password"
            name="passwordConfirm"
            autoComplete="new-password"
            required
            minLength={12}
            className="h-12 w-full rounded-2xl border border-border bg-white px-4 text-base text-ink outline-none transition-colors focus:border-navy"
          />
        </label>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-12 w-full items-center justify-center rounded-2xl bg-navy text-base font-medium text-white disabled:opacity-60"
        >
          {pending ? activationCopy.submitting : activationCopy.submitLabel}
        </button>
      </form>

      {state.message && !state.ok ? (
        <p className="text-sm text-red-700" role="status">
          {state.message}
        </p>
      ) : null}
    </div>
  );
}
