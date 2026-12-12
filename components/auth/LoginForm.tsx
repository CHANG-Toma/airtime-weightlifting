"use client";

import { espaceCopy } from "@/components/auth/copy";

/**
 * Shell UI for Peppy auth. Inputs stay disabled so real credentials
 * are never typed into a non-functional form.
 */
export function LoginForm() {
  return (
    <form
      className="animate-rise animate-rise-delay-1 flex w-full max-w-md flex-col gap-5 sm:gap-6"
      noValidate
      onSubmit={(event) => event.preventDefault()}
      aria-describedby="espace-auth-disabled"
    >
      <p id="espace-auth-disabled" className="text-sm leading-relaxed text-muted">
        {espaceCopy.formDisabledNote}
      </p>

      <div className="flex flex-col gap-2">
        <label
          htmlFor="espace-email"
          className="font-display text-xs uppercase tracking-[0.14em] text-ink"
        >
          {espaceCopy.emailLabel}
        </label>
        <input
          id="espace-email"
          name="email"
          type="email"
          disabled
          autoComplete="off"
          placeholder={espaceCopy.emailPlaceholder}
          className="h-12 w-full border border-border bg-surface/60 px-4 text-base text-muted outline-none"
        />
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <label
            htmlFor="espace-password"
            className="font-display text-xs uppercase tracking-[0.14em] text-ink"
          >
            {espaceCopy.passwordLabel}
          </label>
          <button
            type="button"
            className="inline-flex min-h-11 items-center text-sm text-muted"
            disabled
            title="Bientôt disponible"
          >
            {espaceCopy.forgotLabel}
          </button>
        </div>
        <input
          id="espace-password"
          name="password"
          type="password"
          disabled
          autoComplete="off"
          placeholder={espaceCopy.passwordPlaceholder}
          className="h-12 w-full border border-border bg-surface/60 px-4 text-base text-muted outline-none"
        />
      </div>

      <button
        type="submit"
        disabled
        className="inline-flex h-12 w-full items-center justify-center bg-navy/50 px-7 font-display text-xs uppercase tracking-[0.16em] text-white"
      >
        {espaceCopy.submitLabel}
      </button>

      <p className="text-sm leading-relaxed text-muted">{espaceCopy.peppyNote}</p>
    </form>
  );
}
