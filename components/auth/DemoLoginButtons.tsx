"use client";

import { useTransition } from "react";
import { loginAsDemo } from "@/app/actions/auth";
import { espaceCopy } from "@/components/auth/copy";

export function DemoLoginButtons() {
  const [pending, startTransition] = useTransition();

  return (
    <div className="animate-rise animate-rise-delay-2 mt-10 flex flex-col gap-3 border-t border-border pt-8">
      <p className="font-display text-xs uppercase tracking-[0.14em] text-ink">
        {espaceCopy.demoTitle}
      </p>
      <p className="text-sm leading-relaxed text-muted">{espaceCopy.demoSupport}</p>

      <button
        type="button"
        disabled={pending}
        onClick={() => startTransition(() => loginAsDemo("adherent"))}
        className="inline-flex h-12 w-full flex-col items-center justify-center bg-navy px-5 font-display text-xs uppercase tracking-[0.14em] text-white transition-colors hover:bg-navy-soft disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy"
      >
        <span>{espaceCopy.demoAdherent}</span>
        <span className="mt-0.5 font-sans text-[0.7rem] normal-case tracking-normal text-white/70">
          {espaceCopy.demoAdherentHint}
        </span>
      </button>

      <button
        type="button"
        disabled={pending}
        onClick={() => startTransition(() => loginAsDemo("coach"))}
        className="inline-flex h-12 w-full flex-col items-center justify-center border border-navy bg-transparent px-5 font-display text-xs uppercase tracking-[0.14em] text-navy transition-colors hover:bg-navy hover:text-white disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy"
      >
        <span>{espaceCopy.demoCoach}</span>
        <span className="mt-0.5 font-sans text-[0.7rem] normal-case tracking-normal opacity-70">
          {espaceCopy.demoCoachHint}
        </span>
      </button>

      <button
        type="button"
        disabled={pending}
        onClick={() => startTransition(() => loginAsDemo("box"))}
        className="inline-flex h-12 w-full flex-col items-center justify-center border border-border bg-transparent px-5 font-display text-xs uppercase tracking-[0.14em] text-ink transition-colors hover:border-navy hover:text-navy disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy"
      >
        <span>{espaceCopy.demoBox}</span>
        <span className="mt-0.5 font-sans text-[0.7rem] normal-case tracking-normal text-muted">
          {espaceCopy.demoBoxHint}
        </span>
      </button>
    </div>
  );
}
