"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import {
  finalizeCompetitionEntry,
  markAttempt,
  setLiveDisplayEntry,
} from "@/app/actions/competition-session";
import { dashboardCopy } from "@/components/dashboard/copy";
import { formatKg } from "@/components/dashboard/format";
import {
  bestLiftFromAttempts,
  computeCompetitionTotal,
} from "@/lib/analysis/prediction";
import {
  ATTEMPT_SECONDS,
  attemptClockDuration,
} from "@/lib/competitions/attempt-clock";
import { warmBoardAudio } from "@/lib/competitions/board-tone";
import {
  listLiveAttempts,
  nextLiveAttempt,
  type LiveAttemptFocus,
} from "@/lib/competitions/live-attempt";
import { useAttemptClockTones } from "@/lib/hooks/use-attempt-clock-tones";

type Entry = {
  id: string;
  status: string;
  resultTotal: number | null;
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

function liftLabel(lift: LiveAttemptFocus["lift"]) {
  const copy = dashboardCopy.sessionPage;
  return lift === "snatch" ? copy.snatch : copy.cleanJerk;
}

function statusDot(ok: boolean | null, hasWeight: boolean) {
  if (!hasWeight) return "bg-border";
  if (ok === true) return "bg-navy";
  if (ok === false) return "bg-ink/35";
  return "bg-navy/25 ring-2 ring-navy/40";
}

function isConsecutiveAfterMiss(
  entry: Entry,
  focus: NonNullable<ReturnType<typeof nextLiveAttempt>>,
) {
  if (focus.attempt <= 1) return false;
  const previous = listLiveAttempts(entry).find(
    (attempt) =>
      attempt.lift === focus.lift && attempt.attempt === focus.attempt - 1,
  );
  return previous?.ok === false;
}

export function SessionAttemptBoard({
  competitionId,
  entries,
  liveEntryId,
  liveVotes = [],
}: {
  competitionId: string;
  entries: Entry[];
  liveEntryId: string | null;
  liveVotes?: Array<{ judgeIndex: number; success: boolean }>;
}) {
  const copy = dashboardCopy.sessionPage;
  const [pending, startTransition] = useTransition();
  const [selectedId, setSelectedId] = useState(
    liveEntryId && entries.some((e) => e.id === liveEntryId)
      ? liveEntryId
      : (entries[0]?.id ?? ""),
  );

  const selected =
    entries.find((e) => e.id === selectedId) ?? entries[0] ?? null;

  const focus = useMemo(
    () => (selected ? nextLiveAttempt(selected) : null),
    [selected],
  );

  const clockSeconds = useMemo(() => {
    if (!selected || !focus) return ATTEMPT_SECONDS;
    return attemptClockDuration({
      sameAthleteConsecutiveAfterMiss: isConsecutiveAfterMiss(selected, focus),
    });
  }, [selected, focus]);

  const attemptKey = selected
    ? `${selected.id}:${focus?.lift ?? "-"}:${focus?.attempt ?? "-"}:${focus?.weight ?? "-"}:${clockSeconds}`
    : "none";

  const [secondsLeft, setSecondsLeft] = useState(clockSeconds);
  const clockActive = Boolean(
    selected && focus && focus.weight != null && focus.ok == null,
  );

  useEffect(() => {
    warmBoardAudio();
  }, []);

  useEffect(() => {
    setSecondsLeft(clockSeconds);
  }, [attemptKey, clockSeconds]);

  useEffect(() => {
    if (!clockActive) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev <= 0 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [attemptKey, clockActive]);

  useAttemptClockTones({
    active: clockActive,
    secondsLeft,
    clockSeconds,
    attemptKey,
  });

  useEffect(() => {
    if (!selectedId || selectedId === liveEntryId) return;
    const formData = new FormData();
    formData.set("competitionId", competitionId);
    formData.set("entryId", selectedId);
    startTransition(() => setLiveDisplayEntry(formData));
  }, [competitionId, liveEntryId, selectedId]);

  if (entries.length === 0) {
    return <p className="text-sm text-muted">{copy.noPresent}</p>;
  }

  if (!selected) return null;

  const attempts = listLiveAttempts(selected);
  const hasAnyBar = attempts.some((a) => a.weight != null);
  const allJudged =
    hasAnyBar &&
    attempts.filter((a) => a.weight != null).every((a) => a.ok != null);
  const liveTotal = computeCompetitionTotal(
    [selected.snatch1, selected.snatch2, selected.snatch3],
    [selected.cleanJerk1, selected.cleanJerk2, selected.cleanJerk3],
    [selected.snatch1Ok, selected.snatch2Ok, selected.snatch3Ok],
    [selected.cleanJerk1Ok, selected.cleanJerk2Ok, selected.cleanJerk3Ok],
  );
  const bestSnatch = bestLiftFromAttempts(
    [selected.snatch1, selected.snatch2, selected.snatch3],
    [selected.snatch1Ok, selected.snatch2Ok, selected.snatch3Ok],
  );
  const bestCj = bestLiftFromAttempts(
    [selected.cleanJerk1, selected.cleanJerk2, selected.cleanJerk3],
    [selected.cleanJerk1Ok, selected.cleanJerk2Ok, selected.cleanJerk3Ok],
  );

  function judge(success: boolean) {
    if (!focus || focus.weight == null) return;
    const formData = new FormData();
    formData.set("entryId", selected!.id);
    formData.set("lift", focus.lift);
    formData.set("attempt", String(focus.attempt));
    formData.set("success", success ? "true" : "false");
    startTransition(() => markAttempt(formData));
  }

  function finalize() {
    const formData = new FormData();
    formData.set("entryId", selected!.id);
    startTransition(() => finalizeCompetitionEntry(formData));
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <p className="text-sm text-muted">{copy.stepLiveHint}</p>
        <div className="grid grid-cols-2 gap-2">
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
            className="inline-flex h-11 items-center justify-center rounded-xl border border-navy px-3 text-sm font-medium text-navy"
          >
            {copy.openDisplay}
          </button>
          <button
            type="button"
            title={copy.openJudgesHint}
            onClick={() => {
              window.open(
                `/juge/${competitionId}`,
                "_blank",
                "noopener,noreferrer",
              );
            }}
            className="inline-flex h-11 items-center justify-center rounded-xl border border-navy px-3 text-sm font-medium text-navy"
          >
            {copy.openJudges}
          </button>
        </div>
        {focus && focus.weight != null && focus.ok == null ? (
          <p className="text-center text-xs text-muted">
            {copy.judgesWaiting(liveVotes.length)}
          </p>
        ) : null}
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {entries.map((entry) => {
          const active = entry.id === selected.id;
          const done = entry.status === "COMPLETED";
          return (
            <button
              key={entry.id}
              type="button"
              onClick={() => setSelectedId(entry.id)}
              className={`inline-flex h-11 shrink-0 items-center rounded-full px-4 text-sm font-medium ${
                active
                  ? "bg-navy text-white"
                  : "border border-border bg-surface text-ink"
              }`}
            >
              {entry.user.name.split(" ")[0]}
              {done ? " ✓" : ""}
            </button>
          );
        })}
      </div>

      <section className="rounded-3xl border border-border bg-surface p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-[0.14em] text-navy">
              {copy.pickAthlete}
            </p>
            <h3 className="mt-1 truncate font-display text-2xl uppercase tracking-tight text-ink">
              {selected.user.name}
            </h3>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted">{copy.total}</p>
            <p className="font-display text-2xl text-ink">
              {formatKg(selected.resultTotal ?? liveTotal)}
            </p>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
          <div className="rounded-xl bg-background px-3 py-2">
            <p className="text-xs text-muted">
              {copy.best} {copy.snatch}
            </p>
            <p className="font-medium text-ink">{formatKg(bestSnatch)}</p>
          </div>
          <div className="rounded-xl bg-background px-3 py-2">
            <p className="text-xs text-muted">
              {copy.best} {copy.cleanJerk}
            </p>
            <p className="font-medium text-ink">{formatKg(bestCj)}</p>
          </div>
        </div>

        <ul className="mt-4 flex justify-between gap-1">
          {attempts.map((attempt) => (
            <li key={`${attempt.lift}-${attempt.attempt}`} className="flex-1">
              <div className="flex flex-col items-center gap-1">
                <span
                  className={`size-2.5 rounded-full ${statusDot(attempt.ok, attempt.weight != null)}`}
                />
                <span className="text-xs text-muted">
                  {attempt.lift === "snatch" ? "A" : "EJ"}
                  {attempt.attempt}
                </span>
              </div>
            </li>
          ))}
        </ul>

        {!hasAnyBar ? (
          <p className="mt-6 text-center text-sm text-muted">{copy.needBars}</p>
        ) : focus && focus.weight != null ? (
          <div className="mt-6">
            <p className="text-center text-xs uppercase tracking-[0.14em] text-muted">
              {copy.currentAttempt}
            </p>
            <p className="mt-2 text-center text-sm font-medium text-ink">
              {liftLabel(focus.lift)} · {copy.attempt} {focus.attempt}
            </p>
            <p className="mt-1 text-center font-display text-5xl tracking-tight text-ink">
              {focus.weight}
              <span className="ml-1 text-lg text-muted">kg</span>
            </p>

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
        ) : (
          <p className="mt-6 text-center text-sm text-navy">{copy.allJudged}</p>
        )}

        {(allJudged || selected.status === "COMPLETED") && (
          <button
            type="button"
            disabled={pending || selected.status === "COMPLETED"}
            onClick={finalize}
            className="mt-4 inline-flex h-12 w-full items-center justify-center rounded-xl border border-navy text-sm font-medium text-navy disabled:opacity-50"
          >
            {selected.status === "COMPLETED" ? copy.finalized : copy.finalize}
          </button>
        )}
      </section>
    </div>
  );
}
