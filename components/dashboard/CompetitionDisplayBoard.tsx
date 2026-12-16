"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { BarbellLoadVisual } from "@/components/dashboard/BarbellLoadVisual";
import { dashboardCopy } from "@/components/dashboard/copy";
import {
  ATTEMPT_SECONDS,
  attemptClockDuration,
  WARNING_AT_SECONDS,
} from "@/lib/competitions/attempt-clock";
import { warmBoardAudio } from "@/lib/competitions/board-tone";
import { buildJudgeLights } from "@/lib/competitions/judge-majority";
import {
  listLiveAttempts,
  nextLiveAttempt,
} from "@/lib/competitions/live-attempt";
import type { SessionPhase } from "@/lib/competitions/session-phase";
import type { getCompetitionDisplay } from "@/lib/data/dashboard";
import { useAttemptClockTones } from "@/lib/hooks/use-attempt-clock-tones";
import { site } from "@/lib/site";

function formatPauseClock(totalSeconds: number) {
  const safe = Math.max(0, totalSeconds);
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function phaseBanner(phase: SessionPhase): string | null {
  if (phase.kind !== "lift") return null;
  const copy = dashboardCopy.sessionPage;
  if (phase.platform === "women" && phase.lift === "snatch") {
    return copy.phaseWomenSnatch;
  }
  if (phase.platform === "men" && phase.lift === "snatch") {
    return copy.phaseMenSnatch;
  }
  if (phase.platform === "women") return copy.phaseWomenCj;
  return copy.phaseMenCj;
}

type Data = NonNullable<Awaited<ReturnType<typeof getCompetitionDisplay>>>;

const POLL_MS = 1500;

function formatTimer(totalSeconds: number) {
  const safe = Math.max(0, totalSeconds);
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function secondsRemaining(
  startedAt: Date | string | null | undefined,
  duration: number,
): number | null {
  if (!startedAt) return null;
  const started =
    typeof startedAt === "string" ? new Date(startedAt) : startedAt;
  const elapsed = Math.floor((Date.now() - started.getTime()) / 1000);
  return Math.max(0, duration - elapsed);
}

function isConsecutiveAfterMiss(
  entry: NonNullable<Data["entry"]>,
  focus: NonNullable<ReturnType<typeof nextLiveAttempt>>,
) {
  if (focus.attempt <= 1) return false;
  const previous = listLiveAttempts(entry).find(
    (attempt) =>
      attempt.lift === focus.lift && attempt.attempt === focus.attempt - 1,
  );
  return previous?.ok === false;
}

function RefereeLights({
  ok,
  votes,
}: {
  ok: boolean | null;
  votes: Array<{ judgeIndex: number; success: boolean }>;
}) {
  // Toujours les vrais votes individuels (pas de forçage des 3 voyants).
  const lights = buildJudgeLights(votes);

  return (
    <div
      className="flex items-center justify-center gap-10 sm:gap-14 md:gap-16"
      aria-label={
        ok === true
          ? dashboardCopy.displayBoard.good
          : ok === false
            ? dashboardCopy.displayBoard.noLift
            : dashboardCopy.displayBoard.waiting
      }
    >
      {lights.map((light) => {
        const tone =
          light.success === true
            ? "bg-emerald-400 shadow-[0_0_40px_rgba(52,211,153,0.65)]"
            : light.success === false
              ? "bg-red-500 shadow-[0_0_40px_rgba(239,68,68,0.65)]"
              : "bg-white/25";
        return (
          <div
            key={light.judgeIndex}
            className="flex flex-col items-center gap-3 sm:gap-4"
          >
            <span
              className={`size-14 rounded-full sm:size-20 md:size-24 ${tone}`}
            />
            <span className="font-display text-2xl tracking-[0.14em] text-white sm:text-3xl md:text-4xl">
              {light.judgeIndex}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export function CompetitionDisplayBoard({ data }: { data: Data }) {
  const router = useRouter();
  const copy = dashboardCopy.displayBoard;
  const entry = data.entry;
  const clockStartedAt = data.competition.liveClockStartedAt;

  const focus = useMemo(
    () => data.focus ?? (entry ? nextLiveAttempt(entry) : null),
    [data.focus, entry],
  );

  const clockSeconds = useMemo(() => {
    if (!entry || !focus) return ATTEMPT_SECONDS;
    return attemptClockDuration({
      sameAthleteConsecutiveAfterMiss: isConsecutiveAfterMiss(entry, focus),
    });
  }, [entry, focus]);

  const attemptKey = entry
    ? `${entry.id}:${focus?.lift ?? "-"}:${focus?.attempt ?? "-"}:${clockStartedAt}`
    : `idle:${data.nextUp?.entryId ?? "none"}`;

  const [secondsLeft, setSecondsLeft] = useState(
    () => secondsRemaining(clockStartedAt, clockSeconds) ?? clockSeconds,
  );

  const clockActive = Boolean(
    clockStartedAt &&
      entry &&
      focus &&
      focus.weight != null &&
      focus.ok == null,
  );

  useEffect(() => {
    warmBoardAudio();
  }, []);

  useEffect(() => {
    setSecondsLeft(
      secondsRemaining(clockStartedAt, clockSeconds) ?? clockSeconds,
    );
  }, [attemptKey, clockSeconds, clockStartedAt]);

  useEffect(() => {
    if (!clockActive) return;
    const id = window.setInterval(() => {
      setSecondsLeft(secondsRemaining(clockStartedAt, clockSeconds) ?? 0);
    }, 250);
    return () => window.clearInterval(id);
  }, [attemptKey, clockActive, clockSeconds, clockStartedAt]);

  useAttemptClockTones({
    active: clockActive,
    secondsLeft,
    clockSeconds,
    attemptKey,
  });

  useEffect(() => {
    const id = window.setInterval(() => {
      router.refresh();
    }, POLL_MS);
    return () => window.clearInterval(id);
  }, [router]);

  const liftLabel =
    focus?.lift === "cleanJerk"
      ? copy.cleanJerk
      : focus?.lift === "snatch"
        ? copy.snatch
        : null;

  const weightReady = focus?.weight != null;
  const timerUrgent =
    clockActive &&
    secondsLeft <= WARNING_AT_SECONDS &&
    weightReady &&
    focus?.ok == null;

  const sessionPhase = data.sessionPhase;
  const [pauseLeft, setPauseLeft] = useState(
    sessionPhase.kind === "pause" ? sessionPhase.remainingSeconds : 0,
  );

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

  const idleBanner = phaseBanner(sessionPhase);

  return (
    <div className="relative flex h-dvh max-h-dvh flex-col overflow-hidden bg-[#070b12] text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(42,63,102,0.45),_transparent_55%)]"
      />

      <header className="relative z-10 flex shrink-0 items-center justify-between gap-4 px-5 py-2 pt-[max(0.5rem,env(safe-area-inset-top))] sm:px-8">
        <p className="font-display text-xs uppercase tracking-[0.18em] text-white/55">
          {site.shortName}
        </p>
        <p className="truncate text-right text-sm text-white/45">
          {data.competition.name}
        </p>
      </header>

      {data.resultHoldActive && entry ? (
        <main className="relative z-10 flex min-h-0 flex-1 flex-col items-center justify-between gap-3 overflow-hidden px-5 py-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:px-8">
          <div className="flex w-full shrink-0 flex-col items-center gap-1">
            <h1 className="max-w-[20ch] text-center font-display text-[clamp(1.75rem,5.5vw,3.75rem)] uppercase leading-none tracking-tight text-[#f5d76e]">
              {entry.user.name}
            </h1>
            <p className="font-display text-[clamp(0.95rem,2.2vw,1.5rem)] uppercase tracking-[0.16em] text-white">
              {liftLabel ?? copy.waiting}
              <span className="mx-2 text-white/40">·</span>
              {copy.attempt} {focus?.attempt ?? "—"}
            </p>
          </div>

          <p
            className={`font-display text-[clamp(3rem,14vw,8rem)] uppercase leading-none tracking-tight ${
              focus?.ok === true ? "text-emerald-400" : "text-red-500"
            }`}
          >
            {focus?.ok === true ? copy.validated : copy.failed}
          </p>

          <p className="font-display text-[clamp(2.5rem,8vw,5rem)] tabular-nums leading-none text-white">
            {weightReady ? focus.weight : "—"}
            <span className="ml-2 align-top font-sans text-[clamp(1rem,2vw,1.5rem)] text-white/60">
              {copy.kg}
            </span>
          </p>

          <div className="flex min-h-0 flex-1 items-center justify-center">
            <RefereeLights ok={focus?.ok ?? null} votes={data.votes} />
          </div>
        </main>
      ) : sessionPhase.kind === "pause" ? (
        <div className="relative z-10 flex min-h-0 w-full flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
          <p className="font-display text-[clamp(2rem,6vw,4rem)] uppercase tracking-tight text-white">
            {copy.pauseTitle}
          </p>
          <p className="font-display text-[clamp(3rem,12vw,7rem)] tabular-nums text-[#f5d76e]">
            {formatPauseClock(pauseLeft)}
          </p>
          <p className="text-[clamp(1rem,2.5vw,1.75rem)] text-white/80">
            {copy.pauseSupport}
          </p>
        </div>
      ) : sessionPhase.kind === "done" && (!entry || !clockStartedAt) ? (
        <div className="relative z-10 flex min-h-0 w-full flex-1 flex-col items-center justify-center px-6 text-center">
          <p className="font-display text-[clamp(1.75rem,5vw,3.5rem)] uppercase tracking-tight text-white">
            {copy.phaseDone}
          </p>
        </div>
      ) : !entry || !clockStartedAt ? (
        <div className="relative z-10 flex min-h-0 w-full flex-1 flex-col items-center justify-center gap-5 overflow-hidden px-6 py-4 text-center sm:gap-7 sm:px-10">
          {idleBanner ? (
            <p className="font-display text-sm uppercase tracking-[0.18em] text-white/70 sm:text-base">
              {idleBanner}
            </p>
          ) : null}
          <p className="font-display text-[clamp(1.75rem,5vw,3.5rem)] uppercase tracking-tight text-white">
            {copy.waitingCall}
          </p>
          {data.nextUp ? (
            <>
              <p className="max-w-4xl text-[clamp(1.25rem,3.2vw,2.5rem)] font-medium text-white">
                {copy.nextUp}: {data.nextUp.name} · {data.nextUp.weight}{" "}
                {copy.kg}
              </p>
              <div className="flex w-full max-w-6xl justify-center">
                <BarbellLoadVisual
                  totalKg={data.nextUp.weight}
                  platform={data.nextUp.platform}
                />
              </div>
            </>
          ) : (
            <p className="text-lg text-white/70">{copy.empty}</p>
          )}
        </div>
      ) : (
        <main className="relative z-10 flex min-h-0 flex-1 flex-col items-center justify-between gap-2 overflow-hidden px-5 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:px-8 sm:py-3">
          <div className="flex w-full shrink-0 flex-col items-center gap-1">
            <h1 className="max-w-[20ch] text-center font-display text-[clamp(1.75rem,5.5vw,3.75rem)] uppercase leading-none tracking-tight text-[#f5d76e]">
              {entry.user.name}
            </h1>
            <p className="font-display text-[clamp(0.95rem,2.2vw,1.5rem)] uppercase tracking-[0.16em] text-white/75">
              {liftLabel ?? copy.waiting}
              <span className="mx-2 text-white/25">·</span>
              {copy.attempt}{" "}
              <span className="text-red-400">{focus?.attempt ?? "—"}</span>
            </p>
          </div>

          <div className="flex w-full max-w-5xl shrink-0 items-end justify-between gap-4">
            <p
              className={`font-display tabular-nums leading-none tracking-tight ${
                timerUrgent ? "text-red-400" : "text-red-500"
              } text-[clamp(2.75rem,9vw,5.5rem)]`}
            >
              {formatTimer(secondsLeft)}
            </p>

            <p className="font-display text-[clamp(2.75rem,9vw,5.5rem)] tabular-nums leading-none tracking-tight text-red-500">
              {weightReady ? focus.weight : "—"}
              <span className="ml-1.5 align-top font-sans text-[clamp(0.9rem,2vw,1.5rem)] text-white/50">
                {copy.kg}
              </span>
            </p>
          </div>

          <div className="flex min-h-0 flex-1 items-center justify-center">
            <RefereeLights ok={focus?.ok ?? null} votes={data.votes} />
          </div>
        </main>
      )}
    </div>
  );
}
