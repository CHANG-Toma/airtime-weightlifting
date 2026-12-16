"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  submitJudgeVote,
  type JudgeVoteState,
} from "@/app/actions/judge-votes";
import { dashboardCopy } from "@/components/dashboard/copy";
import { buildJudgeLights } from "@/lib/competitions/judge-majority";
import { nextLiveAttempt } from "@/lib/competitions/live-attempt";
import type { getCompetitionJudgePanel } from "@/lib/data/dashboard";
import { site } from "@/lib/site";

type Data = NonNullable<Awaited<ReturnType<typeof getCompetitionJudgePanel>>>;
type JudgeSlot = 1 | 2 | 3;

const STORAGE_KEY = "airtime-judge-seat";
const POLL_MS = 1500;
const initialState: JudgeVoteState = { ok: false, message: "" };

function readSeat(): JudgeSlot | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw === "1" || raw === "2" || raw === "3") return Number(raw) as JudgeSlot;
  return null;
}

export function JudgePad({
  competitionId,
  data,
}: {
  competitionId: string;
  data: Data;
}) {
  const router = useRouter();
  const copy = dashboardCopy.judgePad;
  const [seat, setSeat] = useState<JudgeSlot | null>(null);
  const [state, action, pending] = useActionState(submitJudgeVote, initialState);

  useEffect(() => {
    setSeat(readSeat());
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => router.refresh(), POLL_MS);
    return () => window.clearInterval(id);
  }, [router]);

  const entry = data.entry;
  const focus = useMemo(
    () => data.focus ?? (entry ? nextLiveAttempt(entry) : null),
    [data.focus, entry],
  );
  const attemptKey = entry
    ? `${entry.id}:${focus?.lift ?? "-"}:${focus?.attempt ?? "-"}:${data.competition.liveClockStartedAt ?? "hold"}`
    : "none";

  // Ne pas bloquer le pad avec un `decided` d’un essai précédent (useActionState).
  const [decidedForAttempt, setDecidedForAttempt] = useState<string | null>(
    null,
  );

  useEffect(() => {
    setDecidedForAttempt(null);
  }, [attemptKey]);

  useEffect(() => {
    if (state.decided) setDecidedForAttempt(attemptKey);
  }, [state.decided, state.message, attemptKey]);

  const lights = buildJudgeLights(data.votes);
  const myVote =
    seat == null
      ? null
      : (data.votes.find(
          (vote: { judgeIndex: number; success: boolean }) =>
            vote.judgeIndex === seat,
        )?.success ?? null);
  const attemptDecided =
    focus?.ok != null || decidedForAttempt === attemptKey;

  function chooseSeat(next: JudgeSlot) {
    window.localStorage.setItem(STORAGE_KEY, String(next));
    setSeat(next);
  }

  if (seat == null) {
    return (
      <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-6 px-4 py-8">
        <div>
          <p className="font-display text-xs uppercase tracking-[0.14em] text-navy">
            {site.shortName}
          </p>
          <h1 className="mt-2 font-display text-3xl uppercase tracking-tight text-ink">
            {copy.title}
          </h1>
          <p className="mt-2 text-sm text-muted">{copy.pickSeat}</p>
        </div>
        <div className="grid gap-3">
          {([1, 2, 3] as const).map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => chooseSeat(n)}
              className="inline-flex h-16 items-center justify-center rounded-2xl bg-navy text-lg font-medium text-white"
            >
              {copy.seat(n)}
            </button>
          ))}
        </div>
      </div>
    );
  }

  const liftLabel =
    focus?.lift === "cleanJerk"
      ? dashboardCopy.displayBoard.cleanJerk
      : focus?.lift === "snatch"
        ? dashboardCopy.displayBoard.snatch
        : null;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-5 px-4 py-5 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-display text-xs uppercase tracking-[0.14em] text-navy">
            {site.shortName}
          </p>
          <p className="mt-1 truncate text-sm text-muted">
            {data.competition.name}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            window.localStorage.removeItem(STORAGE_KEY);
            setSeat(null);
          }}
          className="inline-flex h-11 shrink-0 items-center rounded-xl border border-border px-3 text-sm text-ink"
        >
          {copy.seat(seat)} · {copy.changeSeat}
        </button>
      </header>

      {data.resultHoldActive && entry && focus && focus.weight != null ? (
        <section className="rounded-3xl border border-border bg-surface p-5 text-center">
          <h2 className="font-display text-3xl uppercase tracking-tight text-ink">
            {entry.user.name}
          </h2>
          <p
            className={`mt-4 font-display text-4xl uppercase tracking-tight ${
              focus.ok ? "text-emerald-600" : "text-red-600"
            }`}
          >
            {copy.decided}
          </p>
          <p className="mt-2 font-display text-5xl tracking-tight text-ink">
            {focus.weight}
            <span className="ml-1 text-xl text-muted">{copy.kg}</span>
          </p>
        </section>
      ) : !entry || !data.competition.liveClockStartedAt || !focus || focus.weight == null ? (
        <p className="rounded-2xl border border-dashed border-border px-4 py-10 text-center text-sm text-muted">
          {data.nextUp
            ? `${copy.empty} · ${dashboardCopy.displayBoard.nextUp}: ${data.nextUp.name}`
            : copy.empty}
        </p>
      ) : (
        <>
          <section className="rounded-3xl border border-border bg-surface p-5 text-center">
            <h2 className="font-display text-3xl uppercase tracking-tight text-ink">
              {entry.user.name}
            </h2>
            <p className="mt-2 text-sm text-muted">
              {liftLabel} · {copy.attempt} {focus.attempt}
            </p>
            <p className="mt-3 font-display text-6xl tracking-tight text-ink">
              {focus.weight}
              <span className="ml-1 text-xl text-muted">{copy.kg}</span>
            </p>

            <ul className="mt-5 flex justify-center gap-4">
              {lights.map((light) => (
                <li key={light.judgeIndex} className="flex flex-col items-center gap-1">
                  <span
                    className={`size-4 rounded-full ${
                      light.success === true
                        ? "bg-emerald-500"
                        : light.success === false
                          ? "bg-red-500"
                          : "bg-border"
                    }`}
                  />
                  <span className="text-xs text-muted">{light.judgeIndex}</span>
                </li>
              ))}
            </ul>
          </section>

          {attemptDecided ? (
            <p
              className={`rounded-2xl px-4 py-4 text-center text-base font-medium ${
                (focus?.ok ?? state.message.includes("Bon"))
                  ? "bg-emerald-50 text-emerald-800"
                  : "bg-red-50 text-red-800"
              }`}
              role="status"
            >
              {copy.decided}
            </p>
          ) : (
            <form action={action} className="grid grid-cols-2 gap-3">
              <input type="hidden" name="competitionId" value={competitionId} />
              <input type="hidden" name="judgeIndex" value={seat} />
              <button
                type="submit"
                name="success"
                value="true"
                disabled={pending}
                className={`inline-flex h-28 flex-col items-center justify-center rounded-3xl text-xl font-medium text-white disabled:opacity-60 ${
                  myVote === true ? "bg-emerald-700 ring-4 ring-emerald-300" : "bg-emerald-600"
                }`}
              >
                {copy.white}
              </button>
              <button
                type="submit"
                name="success"
                value="false"
                disabled={pending}
                className={`inline-flex h-28 flex-col items-center justify-center rounded-3xl text-xl font-medium text-white disabled:opacity-60 ${
                  myVote === false ? "bg-red-700 ring-4 ring-red-300" : "bg-red-600"
                }`}
              >
                {copy.red}
              </button>
            </form>
          )}

          {state.message && !state.ok ? (
            <p className="text-center text-sm text-red-700" role="status">
              {state.message}
            </p>
          ) : null}
          {state.message &&
          state.ok &&
          (decidedForAttempt === attemptKey || myVote != null) ? (
            <p className="text-center text-sm text-navy" role="status">
              {state.decided
                ? state.message
                : myVote != null
                  ? copy.voted
                  : state.message}
            </p>
          ) : null}
        </>
      )}
    </div>
  );
}
