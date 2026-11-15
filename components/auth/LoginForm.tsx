"use client";

import type { FormEvent } from "react";
import { espaceCopy } from "@/content/site";

/** Front-only login shell. Peppy auth will plug in later; no credentials are sent. */
export function LoginForm() {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="animate-rise animate-rise-delay-1 flex w-full max-w-md flex-col gap-5 sm:gap-6"
      noValidate
    >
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
          autoComplete="email"
          inputMode="email"
          placeholder={espaceCopy.emailPlaceholder}
          className="h-12 w-full border border-border bg-surface px-4 text-base text-ink outline-none transition-[border-color,box-shadow] placeholder:text-muted/70 focus:border-navy focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--navy)_18%,transparent)]"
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
            className="inline-flex min-h-11 items-center text-sm text-muted underline-offset-2 hover:text-ink hover:underline"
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
          autoComplete="current-password"
          placeholder={espaceCopy.passwordPlaceholder}
          className="h-12 w-full border border-border bg-surface px-4 text-base text-ink outline-none transition-[border-color,box-shadow] placeholder:text-muted/70 focus:border-navy focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--navy)_18%,transparent)]"
        />
      </div>

      <button
        type="submit"
        className="inline-flex h-12 w-full items-center justify-center bg-navy px-7 font-display text-xs uppercase tracking-[0.16em] text-white transition-colors hover:bg-navy-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy"
      >
        {espaceCopy.submitLabel}
      </button>

      <p className="text-sm leading-relaxed text-muted">{espaceCopy.peppyNote}</p>
    </form>
  );
}
