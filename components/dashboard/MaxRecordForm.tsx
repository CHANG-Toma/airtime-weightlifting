"use client";

import { Exercise } from "@prisma/client";
import { useActionState, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  updatePersonalMax,
  type RecordActionState,
} from "@/app/actions/records";
import { dashboardCopy } from "@/components/dashboard/copy";
import { labelExercise, labelExerciseEn } from "@/lib/data/dashboard";
import { useIsClient } from "@/lib/hooks/use-is-client";

const initialState: RecordActionState = { ok: false, message: "" };

export function MaxRecordForm({
  exercise,
  bestKg,
}: {
  exercise: Exercise;
  bestKg: number | null;
}) {
  const copy = dashboardCopy.adherent;
  const titleId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const mounted = useIsClient();
  const [state, action, pending] = useActionState(
    updatePersonalMax,
    initialState,
  );
  const [seenState, setSeenState] = useState(state);
  if (state !== seenState) {
    setSeenState(state);
    if (state.ok && state.message === "updated" && open) {
      setOpen(false);
    }
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    const focusTimer = window.setTimeout(() => inputRef.current?.select(), 50);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(focusTimer);
    };
  }, [open]);

  const feedback =
    state.message === "unchanged"
      ? copy.maxUnchanged
      : state.message === "invalid"
        ? copy.maxInvalid
        : state.message === "increase_cap"
          ? copy.maxIncreaseCap
          : state.message === "competition_floor"
            ? copy.maxCompetitionFloor
            : state.message === "rate_limited"
              ? copy.maxRateLimited
              : null;

  const dialog =
    open && mounted
      ? createPortal(
          <div className="fixed inset-0 z-[100] flex items-end justify-center touch-manipulation sm:items-center sm:p-4">
            <button
              type="button"
              aria-label={copy.maxClose}
              className="absolute inset-0 cursor-pointer bg-ink/75 backdrop-blur-[3px]"
              onClick={() => setOpen(false)}
            />
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              className="animate-day-swap relative z-10 w-full max-w-md rounded-t-3xl bg-surface px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-[0_-16px_48px_-8px_rgba(0,0,0,0.35)] sm:rounded-3xl sm:p-6"
              onClick={(event) => event.stopPropagation()}
              onPointerDown={(event) => event.stopPropagation()}
            >
              <div
                aria-hidden
                className="mx-auto mb-4 h-1 w-10 rounded-full bg-border sm:hidden"
              />

              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-display text-xs uppercase tracking-[0.14em] text-navy">
                    {copy.maxEdit}
                  </p>
                  <h3
                    id={titleId}
                    className="mt-1 text-lg font-medium leading-snug text-ink"
                  >
                    {labelExercise(exercise)}
                  </h3>
                  <p className="mt-0.5 text-sm text-muted">
                    {labelExerciseEn(exercise)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-xl leading-none text-muted transition-colors hover:bg-background hover:text-ink"
                  aria-label={copy.maxClose}
                >
                  ×
                </button>
              </div>

              <div className="mt-5 rounded-2xl bg-background px-4 py-4 text-center">
                <p className="text-xs tracking-[0.12em] text-muted uppercase">
                  {copy.maxCurrent}
                </p>
                <p className="mt-1 font-display text-4xl tabular-nums text-navy">
                  {bestKg ?? "—"}
                  {bestKg != null ? (
                    <span className="ml-1 text-base text-muted">{copy.kg}</span>
                  ) : null}
                </p>
              </div>

              <form action={action} className="mt-5 space-y-4">
                <input type="hidden" name="exercise" value={exercise} />
                <label className="block">
                  <span className="mb-2 block text-sm text-muted">
                    {copy.maxNew}
                  </span>
                  <input
                    ref={inputRef}
                    name="weightKg"
                    type="number"
                    inputMode="decimal"
                    step="0.5"
                    min="1"
                    required
                    defaultValue={bestKg ?? undefined}
                    placeholder="0"
                    className="h-14 w-full rounded-2xl border border-border bg-surface px-4 text-center font-display text-3xl tabular-nums text-ink outline-none transition-colors focus:border-navy"
                  />
                </label>

                {feedback ? (
                  <p className="text-center text-sm text-muted" role="status">
                    {feedback}
                  </p>
                ) : null}

                <button
                  type="submit"
                  disabled={pending}
                  className="inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-2xl bg-navy px-4 font-display text-xs uppercase tracking-[0.14em] text-white transition-colors hover:bg-navy-soft disabled:opacity-60"
                >
                  {pending ? copy.maxUpdating : copy.maxUpdate}
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="inline-flex h-11 w-full cursor-pointer items-center justify-center text-sm font-medium text-muted transition-colors hover:text-ink"
                >
                  {copy.maxCancel}
                </button>
              </form>
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <li>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-full min-h-20 w-full cursor-pointer touch-manipulation flex-col justify-between gap-2 rounded-2xl border border-border bg-surface px-3 py-3 text-left shadow-[0_10px_28px_-24px_rgba(26,43,74,0.55)] transition-[border-color,background-color] hover:border-navy hover:bg-navy/[0.03] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
        aria-haspopup="dialog"
        aria-label={`${copy.maxEdit}: ${labelExercise(exercise)}`}
      >
        <p className="line-clamp-2 text-xs leading-snug text-ink">
          <span className="font-medium">{labelExercise(exercise)}</span>
          <span className="text-muted"> / {labelExerciseEn(exercise)}</span>
        </p>
        <p className="font-display text-3xl tabular-nums leading-none tracking-tight text-navy">
          {bestKg ?? "—"}
          {bestKg != null ? (
            <span className="ml-1 text-sm font-sans tracking-normal text-muted">
              {copy.kg}
            </span>
          ) : null}
        </p>
      </button>
      {dialog}
    </li>
  );
}
