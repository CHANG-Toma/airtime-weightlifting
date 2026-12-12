"use client";

import { useState } from "react";
import Link from "next/link";
import { AthleteInviteCard } from "@/components/dashboard/AthleteInviteCard";
import { dashboardCopy } from "@/components/dashboard/copy";
import { formatDate, formatKg } from "@/components/dashboard/format";
import {
  exerciseGroups,
  exerciseLabels,
} from "@/lib/data/dashboard";
import type { getAthleteStats } from "@/lib/data/athlete-stats";
import type { Exercise } from "@prisma/client";

type Data = NonNullable<Awaited<ReturnType<typeof getAthleteStats>>>;
type Tab = "profile" | "stats" | "meets" | "training";

const tabs: {
  id: Tab;
  labelKey: "tabProfile" | "tabStats" | "tabCompetition" | "tabTraining";
}[] = [
  { id: "profile", labelKey: "tabProfile" },
  { id: "stats", labelKey: "tabStats" },
  { id: "meets", labelKey: "tabCompetition" },
  { id: "training", labelKey: "tabTraining" },
];

export function CoachAthleteProfile({ data }: { data: Data }) {
  const copy = dashboardCopy.athleteStats;
  const {
    athlete,
    competence,
    competitions,
    sessions,
    movementStats,
    nextProgram,
  } = data;

  const statsByExercise = new Map(
    movementStats.map((item) => [item.exercise, item]),
  );
  const [tab, setTab] = useState<Tab>("profile");

  const nextMeet = competitions.upcoming[0] ?? null;
  const pastMeets = competitions.past.slice(0, 3);
  const recentLogs = sessions.slice(0, 5);
  const focus =
    competence.insights.find((i) => i.kind === "focus") ??
    competence.insights.find((i) => i.kind === "strength") ??
    null;

  const initials = athlete.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  const meta = [
    athlete.weightCategory,
    athlete.age != null ? `${athlete.age} ans` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/dashboard/coach/adherents"
          className="inline-flex h-11 cursor-pointer items-center text-sm text-muted transition-colors hover:text-navy"
        >
          ← {copy.back}
        </Link>
        <Link
          href={`/dashboard/coach/adherents/${athlete.id}/edit`}
          className="inline-flex h-11 cursor-pointer items-center rounded-full bg-navy px-5 text-sm font-medium text-white transition-colors hover:bg-navy-soft"
        >
          {dashboardCopy.athletes.edit}
        </Link>
      </div>

      <section className="flex items-center gap-4">
        <div
          aria-hidden
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-navy font-display text-lg tracking-wide text-white"
        >
          {initials || "?"}
        </div>
        <div className="min-w-0">
          <h2 className="truncate font-display text-2xl tracking-tight text-ink uppercase sm:text-3xl">
            {athlete.name}
          </h2>
          {meta ? (
            <p className="mt-1 truncate text-sm text-muted">{meta}</p>
          ) : null}
        </div>
      </section>

      <section className="overflow-hidden rounded-3xl bg-navy px-5 py-5 text-white shadow-sm">
        <p className="text-xs tracking-[0.16em] text-white/50 uppercase">
          {copy.total}
        </p>
        <div className="mt-1 flex items-end justify-between gap-4">
          <p className="font-display text-5xl leading-none tracking-tight tabular-nums sm:text-6xl">
            {competence.lifts.total ?? "—"}
          </p>
          <div className="grid grid-cols-2 gap-x-5 gap-y-1 text-right">
            <div>
              <p className="text-xs text-white/45">{copy.snatch}</p>
              <p className="font-display text-xl tabular-nums">
                {competence.lifts.snatch ?? "—"}
              </p>
            </div>
            <div>
              <p className="text-xs text-white/45">{copy.cleanJerk}</p>
              <p className="font-display text-xl tabular-nums">
                {competence.lifts.cleanAndJerk ?? "—"}
              </p>
            </div>
          </div>
        </div>
      </section>

      <div
        role="tablist"
        aria-label="Sections fiche"
        className="grid grid-cols-4 gap-1 rounded-2xl bg-surface p-1 shadow-[inset_0_0_0_1px_var(--border)]"
      >
        {tabs.map(({ id, labelKey }) => {
          const selected = tab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setTab(id)}
              className={`inline-flex h-11 min-h-11 w-full min-w-0 cursor-pointer items-center justify-center rounded-xl px-1 text-center text-xs font-medium tracking-wide transition-colors sm:px-2 sm:text-sm ${
                selected
                  ? "bg-navy text-white shadow-sm"
                  : "text-muted hover:text-ink"
              }`}
            >
              <span className="truncate">{copy[labelKey]}</span>
            </button>
          );
        })}
      </div>

      <div role="tabpanel" className="min-h-[12rem]">
        {tab === "profile" ? (
          <div className="flex flex-col gap-4">
            <AthleteInviteCard
              userId={athlete.id}
              inviteSentAt={athlete.inviteSentAt}
              firstLoginAt={athlete.firstLoginAt}
            />
            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Info label="Email" value={athlete.email} />
              <Info label="Catégorie" value={athlete.weightCategory} />
              <Info
                label="Poids"
                value={
                  athlete.bodyWeightKg != null
                    ? `${athlete.bodyWeightKg} kg`
                    : null
                }
              />
              <Info label="Licence FFHM" value={athlete.ffhmLicence} />
              {athlete.guardianContact ? (
                <Info
                  label="Représentant légal"
                  value={athlete.guardianContact}
                />
              ) : null}
            </dl>
          </div>
        ) : null}

        {tab === "stats" ? (
          <div className="space-y-5">
            <MovementGroup
              title={copy.groupOlympic}
              exercises={exerciseGroups.olympic}
              statsByExercise={statsByExercise}
              maxLabel={copy.maxLabel}
              emptyLabel={copy.noMovementMax}
            />
            <MovementGroup
              title={copy.groupStrength}
              exercises={exerciseGroups.strength}
              statsByExercise={statsByExercise}
              maxLabel={copy.maxLabel}
              emptyLabel={copy.noMovementMax}
            />
            <MovementGroup
              title={copy.groupAccessory}
              exercises={exerciseGroups.accessory}
              statsByExercise={statsByExercise}
              maxLabel={copy.maxLabel}
              emptyLabel={copy.noMovementMax}
            />

            <div>
              <p className="mb-2 text-xs tracking-[0.14em] text-muted uppercase">
                {copy.ratios}
              </p>
              <dl className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <RatioStat
                  label={copy.snatchToCj}
                  value={competence.ratios.snatchToCj}
                />
                <RatioStat
                  label={copy.frontToCj}
                  value={competence.ratios.frontSquatToCj}
                />
                <RatioStat
                  label={copy.backToCj}
                  value={competence.ratios.backSquatToCj}
                />
              </dl>
            </div>
          </div>
        ) : null}

        {tab === "meets" ? (
          <div className="space-y-5">
            <div>
              <p className="mb-2 text-xs tracking-[0.14em] text-muted uppercase">
                {copy.upcoming}
              </p>
              {nextMeet ? (
                <FeatureRow
                  title={nextMeet.competition.name}
                  meta={`${formatDate(nextMeet.competition.date)}${
                    nextMeet.category ? ` · ${nextMeet.category}` : ""
                  }`}
                  value={formatKg(nextMeet.declaredTotal)}
                />
              ) : (
                <p className="text-sm text-muted">{copy.emptyMeet}</p>
              )}
            </div>
            <div>
              <p className="mb-2 text-xs tracking-[0.14em] text-muted uppercase">
                {copy.past}
              </p>
              {pastMeets.length === 0 ? (
                <p className="text-sm text-muted">{copy.noCompetitions}</p>
              ) : (
                <ul className="space-y-2">
                  {pastMeets.map((entry) => (
                    <ListRow
                      key={entry.id}
                      title={entry.competition.name}
                      subtitle={formatDate(entry.competition.date)}
                      trailing={formatKg(
                        entry.resultTotal ?? entry.declaredTotal,
                      )}
                    />
                  ))}
                </ul>
              )}
            </div>
          </div>
        ) : null}

        {tab === "training" ? (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3">
              <SoftStat
                label={copy.weekVolume}
                value={`${data.sessionsLast7Days}`}
                hint={copy.weekHint}
              />
              <SoftStat
                label={copy.sessions30}
                value={`${data.sessionsLast30Days}`}
                hint={copy.monthHint}
              />
            </div>

            <div>
              <p className="mb-2 text-xs tracking-[0.14em] text-muted uppercase">
                {copy.nextProgram}
              </p>
              {nextProgram ? (
                <div className="rounded-2xl bg-surface px-4 py-4 shadow-[inset_0_0_0_1px_var(--border)]">
                  <p className="font-display text-xl tracking-tight text-ink uppercase">
                    {nextProgram.title}
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    {formatWhen(nextProgram.startsAt)} · Coach{" "}
                    {nextProgram.coachName}
                  </p>
                  <ul className="mt-3 space-y-2 border-t border-border pt-3">
                    {nextProgram.blocks.map((block) => (
                      <li
                        key={block.id}
                        className="flex items-baseline justify-between gap-3 text-sm"
                      >
                        <span className="min-w-0 truncate text-ink">
                          {exerciseLabels[block.exercise]} · {block.pctOfMax}% ·{" "}
                          {block.sets}×{block.reps}
                        </span>
                        <span className="shrink-0 font-medium tabular-nums text-navy">
                          {block.targetKg != null
                            ? `${block.targetKg} kg`
                            : "—"}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p className="text-sm text-muted">{copy.noProgram}</p>
              )}
            </div>

            {focus ? (
              <div className="rounded-2xl border border-dashed border-navy/30 bg-navy/[0.04] px-4 py-4">
                <p className="text-xs tracking-[0.14em] text-navy uppercase">
                  {copy.trainingFocus}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  <span className="font-medium text-ink">{focus.title}.</span>{" "}
                  {focus.detail}
                </p>
              </div>
            ) : null}

            <div>
              <p className="mb-2 text-xs tracking-[0.14em] text-muted uppercase">
                {copy.scoredJournal}
              </p>
              {recentLogs.length === 0 ? (
                <p className="text-sm text-muted">{dashboardCopy.noSessions}</p>
              ) : (
                <ul className="space-y-3">
                  {recentLogs.map((session) => (
                    <li
                      key={session.id}
                      className="rounded-2xl bg-surface px-4 py-4 shadow-[inset_0_0_0_1px_var(--border)]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-medium text-ink">
                          {session.slot?.title ?? formatDate(session.date)}
                        </p>
                        <span className="text-xs tracking-[0.12em] text-muted uppercase">
                          {copy.workoutDone}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-muted">
                        {formatDate(session.date)}
                      </p>
                      <ul className="mt-3 space-y-2">
                        {session.sets.map((set) => (
                          <li
                            key={set.id}
                            className="flex items-baseline justify-between gap-3 border-t border-border/70 pt-2 text-sm first:border-t-0 first:pt-0"
                          >
                            <span className="min-w-0 truncate text-ink">
                              {exerciseLabels[set.exercise]}
                            </span>
                            <span className="shrink-0 tabular-nums text-muted">
                              {set.weightKg} kg ·{" "}
                              {copy.blockSets(set.sets, set.reps)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function SoftStat({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="rounded-2xl bg-surface px-4 py-4 shadow-[inset_0_0_0_1px_var(--border)]">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 font-display text-3xl text-ink tabular-nums">{value}</p>
      {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
    </div>
  );
}

type MovementStat = Data["movementStats"][number];

function MovementGroup({
  title,
  exercises,
  statsByExercise,
  maxLabel,
  emptyLabel,
}: {
  title: string;
  exercises: readonly Exercise[];
  statsByExercise: Map<Exercise, MovementStat>;
  maxLabel: string;
  emptyLabel: string;
}) {
  return (
    <div>
      <p className="mb-2 text-xs tracking-[0.14em] text-muted uppercase">
        {title}
      </p>
      <ul className="space-y-2">
        {exercises.map((exercise) => {
          const stat = statsByExercise.get(exercise);
          const bestKg = stat?.bestKg ?? null;
          const loads = stat?.loads ?? [];
          return (
            <li
              key={exercise}
              className="rounded-2xl bg-surface px-4 py-3.5 shadow-[inset_0_0_0_1px_var(--border)]"
            >
              <div className="flex items-baseline justify-between gap-3">
                <p className="text-sm font-medium text-ink">
                  {exerciseLabels[exercise]}
                </p>
                <p className="shrink-0 font-display text-xl text-navy tabular-nums">
                  {bestKg != null ? `${bestKg}` : "—"}
                  {bestKg != null ? (
                    <span className="ml-1 text-xs font-sans tracking-normal text-muted">
                      {maxLabel}
                    </span>
                  ) : null}
                </p>
              </div>
              {loads.length > 0 ? (
                <div className="mt-2 flex flex-wrap gap-2">
                  {loads.map((load) => (
                    <span
                      key={load.pct}
                      className="inline-flex h-9 items-center rounded-full bg-background px-3 text-sm text-ink"
                    >
                      <span className="text-muted">{load.pct}%</span>
                      <span className="mx-1.5 text-border">·</span>
                      <span className="font-medium tabular-nums">
                        {load.weightKg} kg
                      </span>
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-sm text-muted">{emptyLabel}</p>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function RatioStat({
  label,
  value,
}: {
  label: string;
  value: number | null;
}) {
  return (
    <div className="rounded-2xl bg-surface px-4 py-3.5 shadow-[inset_0_0_0_1px_var(--border)]">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-1 font-display text-2xl text-ink tabular-nums">
        {value != null ? `${Math.round(value * 100)} %` : "—"}
      </dd>
    </div>
  );
}

function FeatureRow({
  title,
  meta,
  value,
}: {
  title: string;
  meta: string;
  value?: string;
}) {
  return (
    <div className="flex items-start justify-between gap-3 rounded-2xl bg-surface px-4 py-4 shadow-[inset_0_0_0_1px_var(--border)]">
      <div className="min-w-0">
        <p className="truncate text-base font-medium text-ink">{title}</p>
        <p className="mt-1 text-sm text-muted">{meta}</p>
      </div>
      {value ? (
        <p className="shrink-0 font-display text-xl text-navy tabular-nums">
          {value}
        </p>
      ) : null}
    </div>
  );
}

function ListRow({
  title,
  subtitle,
  trailing,
}: {
  title: string;
  subtitle?: string;
  trailing?: string;
}) {
  return (
    <li className="flex list-none items-center justify-between gap-3 rounded-2xl bg-surface px-4 py-3.5 shadow-[inset_0_0_0_1px_var(--border)]">
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-ink">{title}</p>
        {subtitle ? (
          <p className="mt-0.5 truncate text-sm text-muted">{subtitle}</p>
        ) : null}
      </div>
      {trailing ? (
        <p className="shrink-0 text-sm font-medium text-ink tabular-nums">
          {trailing}
        </p>
      ) : null}
    </li>
  );
}

function Info({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="rounded-2xl bg-surface px-4 py-3.5 shadow-[inset_0_0_0_1px_var(--border)]">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-1 truncate text-sm font-medium text-ink">
        {value ?? "—"}
      </dd>
    </div>
  );
}

function formatWhen(value: Date) {
  return new Intl.DateTimeFormat("fr-FR", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(value);
}
