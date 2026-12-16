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
import { inferBarPlatform } from "@/lib/competitions/plate-loading";
import type { getCompetitionDisplay } from "@/lib/data/dashboard";
import { useAttemptClockTones } from "@/lib/hooks/use-attempt-clock-tones";
import { site } from "@/lib/site";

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
  const lights =
    ok == null
      ? buildJudgeLights(votes)
      : ([1, 2, 3] as const).map((judgeIndex) => ({
          judgeIndex,
          success: ok,
        }));

  return (
    <div
      className="flex items-center gap-4 sm:gap-6"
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
            ? "bg-emerald-400 shadow-[0_0_24px_rgba(52,211,153,0.55)]"
            : light.success === false
              ? "bg-red-500 shadow-[0_0_24px_rgba(239,68,68,0.55)]"
              : "bg-white/15";
        return (
          <div key={light.judgeIndex} className="flex flex-col items-center gap-2">
            <span className={`size-4 rounded-full sm:size-5 ${tone}`} />
            <span className="font-display text-xs tracking-[0.14em] text-white/45">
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

  return (
    <div className="relative flex min-h-dvh flex-col bg-[#070b12] text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(42,63,102,0.45),_transparent_55%)]"
      />

      <header className="relative z-10 flex items-center justify-between gap-4 px-5 pt-[max(1.25rem,env(safe-area-inset-top))] sm:px-10">
        <p className="font-display text-xs uppercase tracking-[0.18em] text-white/55 sm:text-sm">
          {site.shortName}
        </p>
        <p className="truncate text-right text-sm text-white/45 sm:text-base">
          {data.competition.name}
        </p>
      </header>

      {!entry || !clockStartedAt ? (
        <div className="relative z-10 flex flex-1 flex-col items-center justify-center gap-6 px-6 py-8">
          <p className="font-display text-2xl uppercase tracking-tight text-white/50 sm:text-4xl">
            {copy.waitingCall}
          </p>
          {data.nextUp ? (
            <>
              <p className="text-center text-lg text-white/70 sm:text-2xl">
                {copy.nextUp}: {data.nextUp.name} · {data.nextUp.weight}{" "}
                {copy.kg}
              </p>
              <BarbellLoadVisual
                totalKg={data.nextUp.weight}
                platform={data.nextUp.platform}
              />
            </>
          ) : (
            <p className="text-white/40">{copy.empty}</p>
          )}
        </div>
      ) : (
        <main className="relative z-10 flex flex-1 flex-col items-center justify-center gap-6 px-5 py-8 sm:gap-8 sm:px-10 sm:py-12">
          <h1 className="max-w-[18ch] text-center font-display text-4xl uppercase leading-none tracking-tight text-[#f5d76e] sm:text-6xl md:text-7xl">
            {entry.user.name}
          </h1>

          <div className="flex w-full max-w-4xl flex-col items-center gap-8 sm:flex-row sm:items-end sm:justify-between">
            <p
              className={`font-display tabular-nums leading-none tracking-tight ${
                timerUrgent ? "text-red-400" : "text-red-500"
              } text-6xl sm:text-7xl md:text-8xl`}
            >
              {formatTimer(secondsLeft)}
            </p>

            <div className="flex flex-col items-center gap-3 sm:items-end">
              <p className="font-display text-7xl tabular-nums leading-none tracking-tight text-red-500 sm:text-8xl md:text-9xl">
                {weightReady ? focus.weight : "—"}
                <span className="ml-2 align-top font-sans text-2xl text-white/50 sm:text-3xl">
                  {copy.kg}
                </span>
              </p>
              <p className="font-display text-xl uppercase tracking-[0.14em] text-white/70 sm:text-2xl">
                {copy.attempt}{" "}
                <span className="text-red-400">{focus?.attempt ?? "—"}</span>
              </p>
            </div>
          </div>

          {weightReady && focus.weight != null ? (
            <BarbellLoadVisual
              totalKg={focus.weight}
              platform={inferBarPlatform(entry.category)}
            />
          ) : null}

          <RefereeLights ok={focus?.ok ?? null} votes={data.votes} />

          <p className="font-display text-2xl uppercase tracking-[0.16em] text-white/80 sm:text-3xl md:text-4xl">
            {liftLabel ?? copy.waiting}
          </p>
        </main>
      )}
    </div>
  );
}
