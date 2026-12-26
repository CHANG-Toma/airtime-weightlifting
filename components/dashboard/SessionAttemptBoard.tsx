"use client";

import { useActionState, useEffect, useMemo, useState, useTransition } from "react";
import {
  callNextLifter,
  changeNextBarWeight,
  forfeitAttempt,
  markAttempt,
  setCompetitionJudgeCount,
  skipSessionPause,
  type SessionActionState,
} from "@/app/actions/competition-session";
import { SessionLiveScorecard } from "@/components/dashboard/SessionLiveScorecard";
import { RefereeLights } from "@/components/dashboard/RefereeLights";
import { SessionPhaseStrip } from "@/components/dashboard/SessionPhaseStrip";
import { dashboardCopy } from "@/components/dashboard/copy";
import { formatKg } from "@/components/dashboard/format";
import { computeCompetitionTotal } from "@/lib/analysis/prediction";
import {
  ATTEMPT_SECONDS,
  attemptClockDuration,
  WARNING_AT_SECONDS,
} from "@/lib/competitions/attempt-clock";
import { warmBoardAudio } from "@/lib/competitions/board-tone";
import type { CallingCandidate } from "@/lib/competitions/calling-order";
import {
  nextLiveAttempt,
  type LiveAttemptFocus,
} from "@/lib/competitions/live-attempt";
import { resolveJudgeDecision } from "@/lib/competitions/judge-majority";
import {
  isBackToBackCalling,
  type SessionPhase,
} from "@/lib/competitions/session-phase";
import type { JudgeCount } from "@/lib/competitions/judge-count";
import { useAttemptClockTones } from "@/lib/hooks/use-attempt-clock-tones";
import { JudgeSeatLinksBlock } from "@/components/dashboard/JudgeSeatLinksBlock";

type Entry = {
  id: string;
  status: string;
  resultTotal: number | null;
  lotNumber: number | null;
  progression: number;
  snatch1: number | null;
  snatch2: number | null;
  snatch3: number | null;
  cleanJerk1: number | null;
  cleanJerk2: number | null;
  cleanJerk3: number | null;
  snatch1Ok: boolean | null;
  snatch2Ok: boolean | null;
  snatch3Ok: boolean | null;
  cleanJerk1Ok: boolean | null;
  cleanJerk2Ok: boolean | null;
  cleanJerk3Ok: boolean | null;
  user: { name: string };
};

const barInitial: SessionActionState = { ok: false, message: "" };

function liftLabel(lift: LiveAttemptFocus["lift"]) {
  const copy = dashboardCopy.sessionPage;
  return lift === "snatch" ? copy.snatch : copy.cleanJerk;
}

function phaseLabel(phase: SessionPhase): string {
  const copy = dashboardCopy.sessionPage;
  if (phase.kind === "pause") return copy.phasePause;
  if (phase.kind === "done") return copy.phaseDone;
  if (phase.platform === "women" && phase.lift === "snatch") {
    return copy.phaseWomenSnatch;
  }
  if (phase.platform === "men" && phase.lift === "snatch") {
    return copy.phaseMenSnatch;
  }
  if (phase.platform === "women") return copy.phaseWomenCj;
  return copy.phaseMenCj;
}

function formatPauseClock(totalSeconds: number) {
  const safe = Math.max(0, totalSeconds);
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function secondsRemaining(
  startedAt: Date | string | null,
  duration: number,
): number | null {
  if (!startedAt) return null;
  const started = typeof startedAt === "string" ? new Date(startedAt) : startedAt;
  const elapsed = Math.floor((Date.now() - started.getTime()) / 1000);
  return Math.max(0, duration - elapsed);
}

export function SessionAttemptBoard({
  competitionId,
  entries,
  liveEntryId,
  liveClockStartedAt,
  lastCalledEntryId = null,
  callingQueue,
  liveVotes = [],
  sessionPhase,
  resultHoldActive = false,
  resultHoldSuccess = null,
  judgeSeatUrls = [],
  judgeCount = 3 as JudgeCount,
}: {
  competitionId: string;
  entries: Entry[];
  liveEntryId: string | null;
  liveClockStartedAt: Date | string | null;
  lastCalledEntryId?: string | null;
  callingQueue: CallingCandidate[];
  liveVotes?: Array<{ judgeIndex: number; success: boolean }>;
  sessionPhase: SessionPhase;
  resultHoldActive?: boolean;
  resultHoldSuccess?: boolean | null;
  judgeSeatUrls?: { seat: 1 | 2 | 3; url: string }[];
  judgeCount?: JudgeCount;
}) {
  const copy = dashboardCopy.sessionPage;
  const [pending, startTransition] = useTransition();
  const [barState, barAction, barPending] = useActionState(
    changeNextBarWeight,
    barInitial,
  );
  const [pauseLeft, setPauseLeft] = useState(
    sessionPhase.kind === "pause" ? sessionPhase.remainingSeconds : 0,
  );

  const called =
    entries.find((entry) => entry.id === liveEntryId) ?? null;
  const nextInQueue = callingQueue[0] ?? null;
  const inPause = sessionPhase.kind === "pause";
  const phaseDone = sessionPhase.kind === "done";
  const canCallNext =
    !liveClockStartedAt && !inPause && !phaseDone && !resultHoldActive;
  const focus = useMemo(
    () => (called ? nextLiveAttempt(called) : null),
    [called],
  );

  const clockSeconds = useMemo(() => {
    if (!called || !focus) return ATTEMPT_SECONDS;
    return attemptClockDuration({
      sameAthleteBackToBack: isBackToBackCalling({
        liveEntryId: called.id,
        lastCalledEntryId,
      }),
    });
  }, [called, focus, lastCalledEntryId]);

  const attemptKey = called
    ? `${called.id}:${focus?.lift ?? "-"}:${focus?.attempt ?? "-"}:${liveClockStartedAt}`
    : "none";

  const [secondsLeft, setSecondsLeft] = useState(() =>
    secondsRemaining(liveClockStartedAt, clockSeconds) ?? clockSeconds,
  );

  const clockActive = Boolean(
    liveClockStartedAt &&
      called &&
      focus &&
      focus.weight != null &&
      focus.ok == null,
  );

  useEffect(() => {
    warmBoardAudio();
  }, []);

  useEffect(() => {
    setSecondsLeft(
      secondsRemaining(liveClockStartedAt, clockSeconds) ?? clockSeconds,
    );
  }, [attemptKey, clockSeconds, liveClockStartedAt]);

  useEffect(() => {
    if (!clockActive) return;
    const id = window.setInterval(() => {
      setSecondsLeft(
        secondsRemaining(liveClockStartedAt, clockSeconds) ?? 0,
      );
    }, 250);
    return () => window.clearInterval(id);
  }, [attemptKey, clockActive, clockSeconds, liveClockStartedAt]);

  useAttemptClockTones({
    active: clockActive,
    secondsLeft,
    clockSeconds,
    attemptKey,
  });

  useEffect(() => {
    if (sessionPhase.kind !== "pause") {
      setPauseLeft(0);
      return;
    }
    setPauseLeft(sessionPhase.remainingSeconds);
    const id = window.setInterval(() => {
      setPauseLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [sessionPhase]);

  const judgeDecision = useMemo(
    () => resolveJudgeDecision(liveVotes, judgeCount),
    [liveVotes, judgeCount],
  );

  if (entries.length === 0) {
    return <p className="text-sm text-muted">{copy.noPresent}</p>;
  }

  function judge(success: boolean) {
    if (!called || !focus || focus.weight == null) return;
    const formData = new FormData();
    formData.set("entryId", called.id);
    formData.set("lift", focus.lift);
    formData.set("attempt", String(focus.attempt));
    formData.set("success", success ? "true" : "false");
    startTransition(() => markAttempt(formData));
  }

  function callNext() {
    const formData = new FormData();
    formData.set("competitionId", competitionId);
    startTransition(() => callNextLifter(formData));
  }

  function skipPause() {
    const formData = new FormData();
    formData.set("competitionId", competitionId);
    startTransition(() => skipSessionPause(formData));
  }

  function changeJudgeCount(next: JudgeCount) {
    const formData = new FormData();
    formData.set("competitionId", competitionId);
    formData.set("judgeCount", String(next));
    startTransition(() => setCompetitionJudgeCount(formData));
  }

  function quickBarDelta(delta: number) {
    if (!editTarget || !editFocus || editFocus.weight == null) return;
    const formData = new FormData();
    formData.set("entryId", editTarget.id);
    formData.set("weightKg", String(editFocus.weight + delta));
    startTransition(() => {
      void changeNextBarWeight(null, formData);
    });
  }

  function forfeitCurrent() {
    if (!editTarget || !editFocus) return;
    const formData = new FormData();
    formData.set("entryId", editTarget.id);
    formData.set("lift", editFocus.lift);
    formData.set("attempt", String(editFocus.attempt));
    startTransition(() => forfeitAttempt(formData));
  }

  const judgeTie =
    judgeDecision.kind === "tie" &&
    clockActive &&
    focus?.ok == null;
  const canChangeJudgeCount =
    !liveClockStartedAt && !resultHoldActive && !phaseDone;

  const liveTotal = called
    ? computeCompetitionTotal(
        [called.snatch1, called.snatch2, called.snatch3],
        [called.cleanJerk1, called.cleanJerk2, called.cleanJerk3],
        [called.snatch1Ok, called.snatch2Ok, called.snatch3Ok],
        [called.cleanJerk1Ok, called.cleanJerk2Ok, called.cleanJerk3Ok],
      )
    : null;

  const editTarget =
    called && liveClockStartedAt
      ? called
      : nextInQueue
        ? entries.find((entry) => entry.id === nextInQueue.entryId) ?? null
        : null;
  const editFocus = editTarget ? nextLiveAttempt(editTarget) : null;

  const queueBlocked =
    canCallNext && callingQueue.length === 0 && !inPause && !phaseDone;

  const primaryCallLabel = nextInQueue
    ? copy.callNextPrimary(
        nextInQueue.name,
        nextInQueue.weight,
        nextInQueue.attempt,
        liftLabel(nextInQueue.lift),
      )
    : copy.callNext;

  return (
    <div className="flex flex-col gap-4">
      <SessionPhaseStrip sessionPhase={sessionPhase} />

      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-surface px-3 py-2">
        <div className="flex min-w-0 flex-1 gap-1">
          {([1, 2, 3] as const).map((n) => (
            <button
              key={n}
              type="button"
              disabled={!canChangeJudgeCount || pending || judgeCount === n}
              onClick={() => changeJudgeCount(n)}
              className={`inline-flex h-10 min-w-[2.5rem] flex-1 items-center justify-center rounded-lg text-xs font-medium disabled:opacity-50 sm:text-sm ${
                judgeCount === n
                  ? "bg-navy text-white"
                  : "border border-border text-ink"
              }`}
              title={copy.judgeCountHint}
            >
              {n}
            </button>
          ))}
        </div>
        <button
          type="button"
          title={copy.openDisplayHint}
          onClick={() => {
            warmBoardAudio();
            window.open(
              `/affichage/${competitionId}`,
              "_blank",
              "noopener,noreferrer",
            );
          }}
          className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl bg-navy px-3 text-sm font-medium text-white"
        >
          {copy.toolsTv}
        </button>
        <JudgeSeatLinksBlock judgeSeatUrls={judgeSeatUrls} variant="compact" />
      </div>

      {phaseDone ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-4 text-center">
          <p className="font-display text-lg uppercase tracking-tight text-emerald-950">
            {copy.phaseDone}
          </p>
          <p className="mt-1 text-sm text-emerald-900">{copy.phaseDoneRecap}</p>
        </div>
      ) : null}

      {!phaseDone && called && focus && liveClockStartedAt ? (
        <section className="rounded-3xl border border-border bg-surface p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs uppercase tracking-[0.14em] text-navy">
                {copy.calledNow}
              </p>
              <h3 className="mt-1 truncate font-display text-2xl uppercase tracking-tight text-ink">
                {called.user.name}
              </h3>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted">{copy.total}</p>
              <p className="font-display text-2xl text-ink">
                {formatKg(called.resultTotal ?? liveTotal)}
              </p>
              <p className="mt-1 font-display text-lg text-navy">
                {formatTimer(secondsLeft)}
                {secondsLeft <= WARNING_AT_SECONDS ? " !" : ""}
              </p>
            </div>
          </div>

          {focus.weight != null ? (
            <div className="mt-4">
              <p className="text-center text-sm font-medium text-ink">
                {liftLabel(focus.lift)} · {copy.attempt} {focus.attempt}/3
              </p>
              <p className="mt-1 text-center font-display text-5xl tracking-tight text-ink">
                {focus.weight}
                <span className="ml-1 text-lg text-muted">kg</span>
              </p>
              <div className="mt-4">
                <RefereeLights
                  ok={focus.ok}
                  votes={liveVotes}
                  judgeCount={judgeCount}
                  variant="compact"
                />
              </div>
              <p className="mt-3 text-center text-xs text-muted">
                {copy.judgesWaiting(liveVotes.length, judgeCount)}
              </p>

              {judgeTie ? (
                <div
                  className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-3 py-3 text-center"
                  role="status"
                >
                  <p className="text-sm font-medium text-amber-950">
                    {copy.judgeTieTitle}
                  </p>
                  <p className="mt-1 text-xs text-amber-900">{copy.judgeTieHint}</p>
                </div>
              ) : null}

              <p className="mt-5 text-center text-xs uppercase tracking-[0.12em] text-muted">
                {copy.coachOverride}
              </p>
              <div className="mt-2 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => judge(true)}
                  className="inline-flex h-14 items-center justify-center rounded-2xl bg-navy text-base font-medium text-white disabled:opacity-60"
                >
                  {copy.good}
                </button>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => judge(false)}
                  className="inline-flex h-14 items-center justify-center rounded-2xl border-2 border-ink/20 bg-background text-base font-medium text-ink disabled:opacity-60"
                >
                  {copy.noLift}
                </button>
              </div>
            </div>
          ) : null}

          {editTarget &&
          editFocus &&
          editFocus.weight != null &&
          editFocus.ok == null &&
          editTarget.id === called.id ? (
            <div className="mt-4 border-t border-border pt-4">
              <p className="text-xs font-medium uppercase tracking-[0.1em] text-navy">
                {copy.changeBarTitle}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {[1, 2, 5].map((delta) => (
                  <button
                    key={delta}
                    type="button"
                    disabled={barPending || pending}
                    onClick={() => quickBarDelta(delta)}
                    className="inline-flex h-10 items-center justify-center rounded-xl border border-border px-3 text-sm font-medium text-ink"
                  >
                    {copy.quickBarPlus(delta)}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </section>
      ) : !phaseDone && resultHoldActive && called ? (
        <section className="rounded-2xl border border-border bg-surface px-4 py-5 text-center">
          <p className="text-sm text-muted">{copy.resultHold}</p>
          <p
            className={`mt-2 font-display text-2xl uppercase ${
              resultHoldSuccess ? "text-emerald-700" : "text-red-600"
            }`}
          >
            {called.user.name} · {resultHoldSuccess ? copy.good : copy.noLift}
          </p>
        </section>
      ) : null}

      {!phaseDone ? (
      <section className="rounded-3xl border border-border bg-surface p-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-display text-sm uppercase tracking-[0.12em] text-navy">
            {copy.queueTitle}
          </h3>
          {inPause ? (
            <button
              type="button"
              disabled={pending}
              onClick={skipPause}
              className="inline-flex h-11 items-center justify-center rounded-xl bg-navy px-4 text-sm font-medium text-white disabled:opacity-50"
            >
              {copy.skipPause}
            </button>
          ) : canCallNext ? (
            <button
              type="button"
              disabled={pending || !nextInQueue}
              onClick={callNext}
              className="inline-flex min-h-11 max-w-[min(100%,14rem)] items-center justify-center rounded-xl bg-navy px-3 text-xs font-medium leading-snug text-white disabled:opacity-50 sm:max-w-none sm:px-4 sm:text-sm"
            >
              {primaryCallLabel}
            </button>
          ) : liveClockStartedAt ? (
            <p className="text-sm font-medium text-navy">
              {formatTimer(secondsLeft)}
              {secondsLeft <= WARNING_AT_SECONDS ? " !" : ""}
            </p>
          ) : resultHoldActive ? (
            <p
              className={`text-sm font-medium ${
                resultHoldSuccess ? "text-emerald-700" : "text-red-600"
              }`}
            >
              {resultHoldSuccess ? copy.good : copy.noLift}
            </p>
          ) : null}
        </div>

        <p className="mt-2 text-sm font-medium text-navy">
          {phaseLabel(sessionPhase)}
          {inPause ? ` · ${formatPauseClock(pauseLeft)}` : ""}
        </p>
        {resultHoldActive ? (
          <p className="mt-1 text-xs text-muted">{copy.resultHold}</p>
        ) : null}
        {inPause ? (
          <p className="mt-1 text-xs text-muted">{copy.skipPauseHint}</p>
        ) : null}

        {queueBlocked ? (
          <p className="mt-2 text-sm text-amber-800">{copy.queueBlockedHint}</p>
        ) : null}

        {canCallNext && nextInQueue && !queueBlocked ? (
          <button
            type="button"
            disabled={pending}
            onClick={callNext}
            className="mt-4 inline-flex min-h-14 w-full items-center justify-center rounded-2xl bg-navy px-4 text-center text-sm font-medium leading-snug text-white disabled:opacity-50 sm:text-base"
          >
            {primaryCallLabel}
          </button>
        ) : null}

        {inPause ? (
          <p className="mt-3 text-sm text-muted">{copy.phasePauseHint}</p>
        ) : callingQueue.length === 0 ? (
          <p className="mt-3 text-sm text-muted">{copy.queueEmpty}</p>
        ) : (
          <ol className="mt-3 divide-y divide-border overflow-hidden rounded-2xl border border-border">
            {callingQueue.slice(0, 8).map((item, index) => {
              const active =
                liveEntryId === item.entryId && liveClockStartedAt != null;
              return (
                <li
                  key={`${item.entryId}-${item.lift}-${item.attempt}`}
                  className={`flex items-center justify-between gap-3 px-3 py-2.5 text-sm ${
                    active ? "bg-navy text-white" : "bg-background text-ink"
                  }`}
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium">
                      {index + 1}. {item.name}
                      {active ? ` · ${copy.calledNow}` : ""}
                    </p>
                    <p
                      className={`text-xs ${
                        active ? "text-white/70" : "text-muted"
                      }`}
                    >
                      {liftLabel(item.lift)} · {copy.attempt} {item.attempt} ·
                      lot {item.lotNumber}
                    </p>
                  </div>
                  <p className="shrink-0 font-display text-lg">
                    {item.weight}
                    <span className="ml-0.5 text-xs opacity-70">kg</span>
                  </p>
                </li>
              );
            })}
          </ol>
        )}
      </section>
      ) : null}

      {!phaseDone &&
      editTarget &&
      editFocus &&
      editFocus.weight != null &&
      editFocus.ok == null &&
      (!called || !liveClockStartedAt || editTarget.id !== called.id) ? (
        <form
          action={barAction}
          className="rounded-3xl border border-border bg-surface p-4"
        >
          <input type="hidden" name="entryId" value={editTarget.id} />
          <h3 className="font-display text-sm uppercase tracking-[0.12em] text-navy">
            {copy.changeBarTitle}
          </h3>
          <p className="mt-1 text-sm text-muted">
            {editTarget.user.name} · {liftLabel(editFocus.lift)} · {copy.attempt}{" "}
            {editFocus.attempt}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {[1, 2, 5].map((delta) => (
              <button
                key={delta}
                type="button"
                disabled={barPending || pending}
                onClick={() => quickBarDelta(delta)}
                className="inline-flex h-10 items-center justify-center rounded-xl border border-border px-3 text-sm font-medium text-ink"
              >
                {copy.quickBarPlus(delta)}
              </button>
            ))}
          </div>
          <div className="mt-3 flex gap-2">
            <input
              name="weightKg"
              type="number"
              inputMode="decimal"
              step="0.5"
              min="1"
              defaultValue={editFocus.weight}
              key={`${editTarget.id}-${editFocus.lift}-${editFocus.attempt}-${editFocus.weight}`}
              className="h-12 w-full rounded-xl border border-border bg-background px-3 text-base text-ink"
            />
            <button
              type="submit"
              disabled={barPending}
              className="inline-flex h-12 shrink-0 items-center justify-center rounded-xl bg-navy px-4 text-sm font-medium text-white disabled:opacity-60"
            >
              {copy.changeBarSave}
            </button>
          </div>
          <button
            type="button"
            disabled={pending}
            onClick={forfeitCurrent}
            className="mt-3 inline-flex h-11 w-full items-center justify-center rounded-xl border border-red-200 text-sm font-medium text-red-800"
          >
            {copy.forfeitAttempt}
          </button>
          {barState.message ? (
            <p
              className={`mt-2 text-sm ${
                barState.ok ? "text-navy" : "text-red-700"
              }`}
              role="status"
            >
              {barState.message}
            </p>
          ) : (
            <p className="mt-2 text-xs text-muted">{copy.changeBarHint}</p>
          )}
        </form>
      ) : null}

      <SessionLiveScorecard entries={entries} />
    </div>
  );
}

function formatTimer(totalSeconds: number) {
  const safe = Math.max(0, totalSeconds);
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}
