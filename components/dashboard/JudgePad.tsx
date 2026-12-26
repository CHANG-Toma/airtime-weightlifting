"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  claimJudgeSeat,
  submitJudgeVote,
  type ClaimJudgeSeatState,
  type JudgeVoteState,
} from "@/app/actions/judge-votes";
import { dashboardCopy } from "@/components/dashboard/copy";
import {
  isJudgeSeatActive,
  normalizeJudgeCount,
} from "@/lib/competitions/judge-count";
import { buildJudgeLights } from "@/lib/competitions/judge-majority";
import { nextLiveAttempt } from "@/lib/competitions/live-attempt";
import type { getCompetitionJudgePanel } from "@/lib/data/dashboard";
import { site } from "@/lib/site";

type Data = NonNullable<Awaited<ReturnType<typeof getCompetitionJudgePanel>>>;
type JudgeSlot = 1 | 2 | 3;

const POLL_MS = 1500;
const initialVoteState: JudgeVoteState = { ok: false, message: "" };
const initialClaimState: ClaimJudgeSeatState = { ok: false, message: "" };

export function JudgePad({
  competitionId,
  data,
  claimedSeat,
  claimSeat,
  claimToken,
}: {
  competitionId: string;
  data: Data;
  claimedSeat: JudgeSlot | null;
  claimSeat: JudgeSlot | null;
  claimToken: string;
}) {
  const router = useRouter();
  const copy = dashboardCopy.judgePad;
  const judgeCount = normalizeJudgeCount(data.competition.judgeCount);
  const seatInactive =
    claimSeat != null && !isJudgeSeatActive(claimSeat, judgeCount);
  const [seat, setSeat] = useState<JudgeSlot | null>(claimedSeat);
  const [voteState, voteAction, votePending] = useActionState(
    submitJudgeVote,
    initialVoteState,
  );
  const [claimState, claimAction, claimPending] = useActionState(
    claimJudgeSeat,
    initialClaimState,
  );

  useEffect(() => {
    if (claimedSeat != null) setSeat(claimedSeat);
  }, [claimedSeat]);

  useEffect(() => {
    if (claimState.ok && claimState.seat) {
      setSeat(claimState.seat);
      router.replace(`/juge/${competitionId}`);
    }
  }, [claimState.ok, claimState.seat, competitionId, router]);

  useEffect(() => {
    const id = window.setInterval(() => router.refresh(), POLL_MS);
    return () => window.clearInterval(id);
  }, [router]);

  // Auto-claim depuis le lien coach (?seat=&t=).
  useEffect(() => {
    if (
      seat != null ||
      !claimSeat ||
      !claimToken ||
      claimPending ||
      seatInactive
    ) {
      return;
    }
    const form = document.getElementById(
      "judge-claim-form",
    ) as HTMLFormElement | null;
    form?.requestSubmit();
  }, [seat, claimSeat, claimToken, claimPending, seatInactive]);

  const entry = data.entry;
  const focus = useMemo(
    () => data.focus ?? (entry ? nextLiveAttempt(entry) : null),
    [data.focus, entry],
  );
  const attemptKey = entry
    ? `${entry.id}:${focus?.lift ?? "-"}:${focus?.attempt ?? "-"}:${data.competition.liveClockStartedAt ?? "hold"}`
    : "none";

  const lights = buildJudgeLights(data.votes, judgeCount);
  const myVote =
    seat == null
      ? null
      : (data.votes.find(
          (vote: { judgeIndex: number; success: boolean }) =>
            vote.judgeIndex === seat,
        )?.success ?? null);
  const attemptDecided =
    focus?.ok != null ||
    data.resultHoldActive ||
    (myVote != null && judgeCount === 1 && voteState.decided);
  const awaitingOtherJudges =
    myVote != null && focus?.ok == null && !data.resultHoldActive;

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
          <p className="mt-2 text-sm text-muted">{copy.needLink}</p>
        </div>

        {claimSeat && claimToken ? (
          <form id="judge-claim-form" action={claimAction} className="hidden">
            <input type="hidden" name="competitionId" value={competitionId} />
            <input type="hidden" name="judgeIndex" value={claimSeat} />
            <input type="hidden" name="token" value={claimToken} />
            <button type="submit">{copy.activating}</button>
          </form>
        ) : null}

        {seatInactive ? (
          <p className="rounded-2xl border border-border bg-surface px-4 py-4 text-center text-sm text-ink">
            {judgeCount === 1
              ? copy.seatInactiveOneJudge
              : copy.seatInactiveTwoJudges}
          </p>
        ) : null}

        {claimPending ? (
          <p className="text-center text-sm text-muted">{copy.activating}</p>
        ) : null}
        {claimState.message && !claimState.ok ? (
          <p className="text-center text-sm text-red-700" role="status">
            {claimState.message}
          </p>
        ) : null}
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
        <span className="inline-flex h-11 shrink-0 items-center rounded-xl border border-border px-3 text-sm text-ink">
          {copy.seat(seat)}
        </span>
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
                (focus?.ok ?? data.competition.resultHoldSuccess === true)
                  ? "bg-emerald-50 text-emerald-800"
                  : focus?.ok === false || data.competition.resultHoldSuccess === false
                    ? "bg-red-50 text-red-800"
                    : "bg-slate-100 text-slate-800"
              }`}
              role="status"
            >
              {copy.decided}
            </p>
          ) : awaitingOtherJudges ? (
            <p
              className="rounded-2xl bg-slate-100 px-4 py-4 text-center text-base font-medium text-slate-800"
              role="status"
            >
              {copy.voted}
            </p>
          ) : (
            <form
              key={attemptKey}
              action={voteAction}
              className="grid grid-cols-2 gap-3"
            >
              <input type="hidden" name="competitionId" value={competitionId} />
              <input type="hidden" name="judgeIndex" value={seat} />
              <button
                type="submit"
                name="success"
                value="true"
                disabled={votePending}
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
                disabled={votePending}
                className={`inline-flex h-28 flex-col items-center justify-center rounded-3xl text-xl font-medium text-white disabled:opacity-60 ${
                  myVote === false ? "bg-red-700 ring-4 ring-red-300" : "bg-red-600"
                }`}
              >
                {copy.red}
              </button>
            </form>
          )}

          {voteState.message && !voteState.ok ? (
            <p className="text-center text-sm text-red-700" role="status">
              {voteState.message}
            </p>
          ) : null}
          {voteState.message && voteState.ok && (myVote != null || voteState.decided) ? (
            <p className="text-center text-sm text-navy" role="status">
              {voteState.decided
                ? voteState.message
                : myVote != null
                  ? copy.voted
                  : voteState.message}
            </p>
          ) : null}
        </>
      )}
    </div>
  );
}
