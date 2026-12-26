"use client";

import { useActionState, useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import {
  createCompetition,
  type CompetitionActionState,
} from "@/app/actions/competitions";
import { dashboardCopy } from "@/components/dashboard/copy";
import {
  fieldClass,
  labelClass,
  submitClass,
} from "@/components/dashboard/forms";
import { useIsClient } from "@/lib/hooks/use-is-client";

const initialState: CompetitionActionState = { ok: false, message: "" };

function CloseIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M6 6l12 12M18 6L6 18"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function CompetitionCreateForm() {
  const [open, setOpen] = useState(false);
  const mounted = useIsClient();
  const [state, action, pending] = useActionState(
    createCompetition,
    initialState,
  );
  const copy = dashboardCopy.competitionForm;
  const pageCopy = dashboardCopy.competitionsPage;
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-12 w-full items-center justify-center rounded-xl border border-border bg-surface text-sm font-medium text-ink sm:w-auto sm:px-5"
      >
        {pageCopy.createOpen}
      </button>

      {mounted && open
        ? createPortal(
            <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6">
              <button
                type="button"
                aria-label={pageCopy.createClose}
                className="absolute inset-0 bg-ink/45"
                onClick={() => setOpen(false)}
              />
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                className="relative z-10 flex max-h-[min(92dvh,40rem)] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-border bg-surface shadow-xl sm:rounded-3xl"
              >
                <header className="flex items-start justify-between gap-3 border-b border-border px-5 py-4 sm:px-6">
                  <h3
                    id={titleId}
                    className="font-display text-xl tracking-tight text-ink"
                  >
                    {copy.createTitle}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label={pageCopy.createClose}
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border text-ink"
                  >
                    <CloseIcon />
                  </button>
                </header>

                <form
                  action={action}
                  className="overflow-y-auto px-5 py-4 sm:px-6"
                >
                  <div className="grid gap-3 sm:grid-cols-3">
                    <label className="block sm:col-span-2">
                      <span className={labelClass}>{copy.name}</span>
                      <input name="name" required className={fieldClass} />
                    </label>
                    <label className="block">
                      <span className={labelClass}>{copy.date}</span>
                      <input
                        name="date"
                        type="date"
                        required
                        className={fieldClass}
                      />
                    </label>
                    <label className="block sm:col-span-2">
                      <span className={labelClass}>{copy.location}</span>
                      <input name="location" className={fieldClass} />
                    </label>
                    <label className="block">
                      <span className={labelClass}>{copy.entryDeadline}</span>
                      <input
                        name="entryDeadline"
                        type="date"
                        className={fieldClass}
                      />
                    </label>
                    <fieldset className="block sm:col-span-3">
                      <legend className={labelClass}>{copy.judgeCount}</legend>
                      <div className="mt-2 flex flex-wrap gap-3">
                        <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm text-ink">
                          <input
                            type="radio"
                            name="judgeCount"
                            value="3"
                            defaultChecked
                            className="size-4"
                          />
                          {copy.judgeCountThree}
                        </label>
                        <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm text-ink">
                          <input
                            type="radio"
                            name="judgeCount"
                            value="2"
                            className="size-4"
                          />
                          {copy.judgeCountTwo}
                        </label>
                        <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm text-ink">
                          <input
                            type="radio"
                            name="judgeCount"
                            value="1"
                            className="size-4"
                          />
                          {copy.judgeCountOne}
                        </label>
                      </div>
                    </fieldset>
                  </div>
                  <p className="mt-2 text-xs text-muted">
                    {copy.entryDeadlineHint}
                  </p>
                  {state.message ? (
                    <p className="mt-3 text-sm text-red-700" role="status">
                      {state.message}
                    </p>
                  ) : null}
                  <div className="mt-4 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
                    <button
                      type="submit"
                      disabled={pending}
                      className={submitClass}
                    >
                      {pending ? copy.saving : copy.create}
                    </button>
                  </div>
                </form>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
