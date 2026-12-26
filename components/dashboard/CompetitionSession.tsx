"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SessionAnnounceForm } from "@/components/dashboard/SessionAnnounceForm";
import { SessionAttemptBoard } from "@/components/dashboard/SessionAttemptBoard";
import { SessionPresenceList } from "@/components/dashboard/SessionPresenceList";
import { dashboardCopy } from "@/components/dashboard/copy";
import { formatDate } from "@/components/dashboard/format";
import type { getCompetitionSession } from "@/lib/data/dashboard";

type Data = NonNullable<Awaited<ReturnType<typeof getCompetitionSession>>>;
type Step = "presence" | "announce" | "live";

const LIVE_POLL_MS = 2000;

export function CompetitionSession({
  data,
  judgeSeatUrls = [],
  judgeCount = 3,
}: {
  data: Data;
  judgeSeatUrls?: { seat: 1 | 2 | 3; url: string }[];
  judgeCount?: 2 | 3;
}) {
  const copy = dashboardCopy.sessionPage;
  const router = useRouter();
  const [step, setStep] = useState<Step>("presence");

  useEffect(() => {
    if (step !== "live") return;
    const id = window.setInterval(() => router.refresh(), LIVE_POLL_MS);
    return () => window.clearInterval(id);
  }, [step, router]);

  const presentCount = data.entries.filter((e) => e.present === true).length;
  const markedCount = data.entries.filter((e) => e.present != null).length;
  const barsReady = data.presentEntries.filter(
    (e) =>
      e.snatch1 != null ||
      e.snatch2 != null ||
      e.snatch3 != null ||
      e.cleanJerk1 != null ||
      e.cleanJerk2 != null ||
      e.cleanJerk3 != null,
  ).length;

  const steps = useMemo(
    () =>
      [
        {
          id: "presence" as const,
          label: copy.stepPresence,
          meta: copy.markedCount(markedCount, data.entries.length),
        },
        {
          id: "announce" as const,
          label: copy.stepAnnounce,
          meta:
            presentCount === 0
              ? "—"
              : `${barsReady}/${presentCount}`,
        },
        {
          id: "live" as const,
          label: copy.stepLive,
          meta: copy.presentCount(presentCount, data.entries.length),
        },
      ] as const,
    [
      barsReady,
      copy,
      data.entries.length,
      markedCount,
      presentCount,
    ],
  );

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-5 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/dashboard/coach/competitions"
          className="inline-flex h-11 items-center text-sm text-navy underline-offset-2 hover:underline"
        >
          ← {copy.back}
        </Link>
        <p className="text-right text-xs text-muted">
          {formatDate(data.competition.date)}
          {data.competition.location ? (
            <>
              <br />
              {data.competition.location}
            </>
          ) : null}
        </p>
      </div>

      <header>
        <h2 className="font-display text-2xl uppercase tracking-tight text-ink">
          {data.competition.name}
        </h2>
        <p className="mt-1 text-sm text-muted">{copy.support}</p>
      </header>

      <nav
        className="grid grid-cols-3 gap-1.5 rounded-2xl border border-border bg-surface p-1.5"
        aria-label="Phases séance"
      >
        {steps.map((item) => {
          const active = step === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setStep(item.id)}
              className={`flex min-h-14 flex-col items-center justify-center rounded-xl px-1 py-2 transition-colors ${
                active ? "bg-navy text-white" : "text-ink"
              }`}
            >
              <span className="text-center text-[0.7rem] font-medium uppercase tracking-[0.08em] sm:text-xs">
                {item.label}
              </span>
              <span
                className={`mt-0.5 text-[0.7rem] ${
                  active ? "text-white/70" : "text-muted"
                }`}
              >
                {item.meta}
              </span>
            </button>
          );
        })}
      </nav>

      {step === "presence" ? (
        <SessionPresenceList
          entries={data.entries}
          onContinue={() => setStep("announce")}
        />
      ) : null}

      {step === "announce" ? (
        data.presentEntries.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border px-4 py-8 text-center">
            <p className="text-sm text-muted">{copy.noPresent}</p>
            <button
              type="button"
              onClick={() => setStep("presence")}
              className="mt-4 inline-flex h-11 items-center justify-center rounded-xl border border-navy px-4 text-sm font-medium text-navy"
            >
              {copy.stepPresence}
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <p className="text-sm text-muted">{copy.stepAnnounceHint}</p>
            {data.presentEntries.map((entry) => (
              <SessionAnnounceForm key={entry.id} entry={entry} />
            ))}
            <button
              type="button"
              onClick={() => setStep("live")}
              className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-navy text-sm font-medium text-white"
            >
              {copy.next}
            </button>
          </div>
        )
      ) : null}

      {step === "live" ? (
        <SessionAttemptBoard
          competitionId={data.competition.id}
          entries={data.presentEntries}
          liveEntryId={data.competition.liveEntryId}
          liveClockStartedAt={data.competition.liveClockStartedAt}
          lastCalledEntryId={data.competition.lastCalledEntryId}
          callingQueue={data.callingQueue}
          liveVotes={data.liveVotes}
          sessionPhase={data.sessionPhase}
          resultHoldActive={data.resultHoldActive}
          resultHoldSuccess={data.competition.resultHoldSuccess}
          judgeSeatUrls={judgeSeatUrls}
          judgeCount={data.competition.judgeCount}
        />
      ) : null}
    </div>
  );
}
