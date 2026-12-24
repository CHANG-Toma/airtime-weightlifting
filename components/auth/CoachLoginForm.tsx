"use client";

import { useActionState } from "react";
import {
  loginCoachWithPassword,
  type CoachPasswordLoginState,
} from "@/app/actions/auth";
import { espaceCopy } from "@/components/auth/copy";

const initialState: CoachPasswordLoginState = { ok: false, message: "" };

export function CoachLoginForm() {
  const [state, action, pending] = useActionState(
    loginCoachWithPassword,
    initialState,
  );

  return (
    <div className="animate-rise animate-rise-delay-2 flex flex-col gap-5">
      <div>
        <p className="font-display text-xs uppercase tracking-[0.14em] text-ink">
          {espaceCopy.coachLoginTitle}
        </p>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          {espaceCopy.coachLoginSupport}
        </p>
      </div>

      <form action={action} className="grid gap-3">
        <label className="grid gap-1.5">
          <span className="text-sm font-medium text-ink">
            {espaceCopy.emailLabel}
          </span>
          <input
            type="email"
            name="email"
            autoComplete="email"
            required
            inputMode="email"
            className="h-12 w-full rounded-2xl border border-border bg-white px-4 text-base text-ink outline-none transition-colors focus:border-navy"
          />
        </label>
        <label className="grid gap-1.5">
          <span className="text-sm font-medium text-ink">
            {espaceCopy.passwordLabel}
          </span>
          <input
            type="password"
            name="password"
            autoComplete="current-password"
            required
            className="h-12 w-full rounded-2xl border border-border bg-white px-4 text-base text-ink outline-none transition-colors focus:border-navy"
          />
        </label>
        <button
          type="submit"
          disabled={pending}
          className="mt-1 inline-flex h-12 w-full items-center justify-center rounded-2xl bg-navy text-base font-medium text-white transition-colors hover:bg-navy-soft disabled:opacity-60"
        >
          {pending ? espaceCopy.submitting : espaceCopy.submitLabel}
        </button>
      </form>

      {state.message && !state.ok ? (
        <p className="text-sm text-red-700" role="status">
          {state.message}
        </p>
      ) : null}

      <p className="text-sm leading-relaxed text-muted">
        {espaceCopy.adherentHint}
      </p>
    </div>
  );
}