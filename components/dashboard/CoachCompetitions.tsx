"use client";

import { useState } from "react";
import Link from "next/link";
import { EntryStatus } from "@prisma/client";
import { importNearbyCompetition } from "@/app/actions/competitions";
import { CompetitionCreateForm } from "@/components/dashboard/CompetitionCreateForm";
import { CompetitionRegisterForm } from "@/components/dashboard/CompetitionRegisterForm";
import { CompetitionResultsForm } from "@/components/dashboard/CompetitionResultsForm";
import { dashboardCopy } from "@/components/dashboard/copy";
import { formatDate, formatKg } from "@/components/dashboard/format";
import { ExternalLink } from "@/components/ui/ExternalLink";
import type { getCoachCompetitions } from "@/lib/data/dashboard";

type Data = Awaited<ReturnType<typeof getCoachCompetitions>>;
type Competition = Data["upcoming"][number];
type Tab = "upcoming" | "past" | "nearby";

const statusLabels: Record<EntryStatus, string> = {
  DRAFT: dashboardCopy.competitionsPage.statusDraft,
  REGISTERED: dashboardCopy.competitionsPage.statusRegistered,
  COMPLETED: dashboardCopy.competitionsPage.statusCompleted,
};

function CompetitionCard({
  competition,
  variant,
  athletes,
}: {
  competition: Competition;
  variant: "upcoming" | "past";
  athletes: Data["athletes"];
}) {
  const copy = dashboardCopy.competitionsPage;
  const registeredIds = new Set(competition.entries.map((e) => e.userId));
  const availableAthletes = athletes.filter(
    (athlete) => !registeredIds.has(athlete.id),
  );
  const registeredCount = competition.entries.filter(
    (e) => e.status !== EntryStatus.DRAFT,
  ).length;

  return (
    <article className="min-w-0 overflow-hidden rounded-2xl border border-border bg-surface">
      <div className="px-4 py-4 sm:px-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate font-display text-lg uppercase tracking-tight text-ink">
              {competition.name}
            </h3>
            <p className="mt-1 text-sm text-muted">
              {formatDate(competition.date)}
              {competition.location ? ` · ${competition.location}` : ""}
            </p>
          </div>
          <p className="shrink-0 rounded-full bg-background px-2.5 py-1 text-xs text-muted">
            {registeredCount} {copy.athletesShort}
          </p>
        </div>

        {variant === "upcoming" ? (
          <Link
            href={`/dashboard/coach/competitions/${competition.id}/seance`}
            className="mt-4 flex h-12 w-full flex-col items-center justify-center rounded-xl bg-navy text-white"
          >
            <span className="text-sm font-medium">{copy.openSession}</span>
            <span className="text-xs text-white/70">{copy.openSessionHint}</span>
          </Link>
        ) : null}
      </div>

      {competition.entries.length === 0 ? (
        <p className="border-t border-border px-4 py-4 text-sm text-muted sm:px-5">
          {copy.noEntries}
        </p>
      ) : (
        <ul className="divide-y divide-border border-t border-border">
          {competition.entries.map((entry) => (
            <li key={entry.id} className="px-4 py-3 sm:px-5">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink">
                    {entry.user.name}
                  </p>
                  <p className="truncate text-xs text-muted">
                    {entry.category ?? "—"} · {statusLabels[entry.status]}
                  </p>
                </div>
                <p className="shrink-0 font-display text-base text-ink">
                  {formatKg(
                    variant === "past"
                      ? (entry.resultTotal ?? entry.declaredTotal)
                      : entry.declaredTotal,
                  )}
                </p>
              </div>
              {variant === "past" ? (
                <details className="mt-2">
                  <summary className="cursor-pointer text-xs text-navy">
                    {copy.editResults}
                  </summary>
                  <CompetitionResultsForm
                    embedded
                    entryId={entry.id}
                    athleteName={entry.user.name}
                    defaults={{
                      snatch1: entry.snatch1,
                      snatch2: entry.snatch2,
                      snatch3: entry.snatch3,
                      cleanJerk1: entry.cleanJerk1,
                      cleanJerk2: entry.cleanJerk2,
                      cleanJerk3: entry.cleanJerk3,
                      snatch1Ok: entry.snatch1Ok,
                      snatch2Ok: entry.snatch2Ok,
                      snatch3Ok: entry.snatch3Ok,
                      cleanJerk1Ok: entry.cleanJerk1Ok,
                      cleanJerk2Ok: entry.cleanJerk2Ok,
                      cleanJerk3Ok: entry.cleanJerk3Ok,
                    }}
                  />
                </details>
              ) : null}
            </li>
          ))}
        </ul>
      )}

      {variant === "upcoming" ? (
        <details className="border-t border-border bg-background">
          <summary className="cursor-pointer px-4 py-3 text-sm text-navy sm:px-5">
            {copy.registerToggle}
          </summary>
          <CompetitionRegisterForm
            competitionId={competition.id}
            athletes={availableAthletes}
          />
        </details>
      ) : null}
    </article>
  );
}

export function CoachCompetitions({ data }: { data: Data }) {
  const copy = dashboardCopy.competitionsPage;
  const [tab, setTab] = useState<Tab>("upcoming");

  return (
    <div className="flex flex-col gap-5 animate-rise">
      <div>
        <h1 className="font-display text-2xl uppercase tracking-tight text-ink">
          {copy.title}
        </h1>
        <p className="mt-1 text-sm text-muted">{copy.support}</p>
      </div>

      <CompetitionCreateForm />

      <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-border bg-surface p-1.5">
        {(
          [
            ["upcoming", copy.upcoming, data.counts.upcoming],
            ["past", copy.past, data.counts.past],
            ["nearby", copy.nearby, data.counts.nearby],
          ] as const
        ).map(([id, label, count]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex h-12 flex-col items-center justify-center rounded-xl px-1 text-xs font-medium sm:text-sm ${
              tab === id ? "bg-navy text-white" : "text-ink"
            }`}
          >
            <span>{label}</span>
            <span className={tab === id ? "text-white/70" : "text-muted"}>
              {count}
            </span>
          </button>
        ))}
      </div>

      {tab === "nearby" ? (
        <section className="flex flex-col gap-3">
          <p className="text-sm text-muted">{copy.nearbySupport}</p>
          <p className="text-xs text-muted">
            {data.nearbyMeta.source === "live"
              ? copy.nearbyLive
              : copy.nearbyFallback}
          </p>
          {data.nearbyMeta.source === "live" &&
          data.nearbyMeta.liveUpcomingCount === 0 &&
          data.nearby.length > 0 ? (
            <p className="text-sm text-muted">{copy.nearbyRecentNote}</p>
          ) : null}
          {data.nearby.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted">
              {data.nearbyMeta.source === "live"
                ? copy.nearbyEmptyLive
                : copy.emptyNearby}
            </p>
          ) : (
            <ul className="flex flex-col gap-3">
              {data.nearby.map((meet) => (
                <li
                  key={meet.externalKey}
                  className="rounded-2xl border border-border bg-surface p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-medium text-ink">
                          {meet.name}
                        </h3>
                        {meet.timing === "recent" ? (
                          <span className="text-xs font-medium text-muted">
                            {copy.nearbyRecentBadge}
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-1 text-sm text-muted">
                        {formatDate(new Date(meet.date))} · {meet.location}
                      </p>
                      <p className="mt-1 text-xs text-muted">
                        {meet.distanceKm != null
                          ? `${meet.distanceKm} km · `
                          : ""}
                        {meet.kind ? `${meet.kind} · ` : ""}
                        {meet.source}
                      </p>
                      {meet.url ? (
                        <ExternalLink
                          href={meet.url}
                          className="mt-2 inline-flex min-h-11 items-center text-xs font-medium text-navy underline-offset-2 hover:underline"
                        >
                          {copy.nearbyOpenSource}
                        </ExternalLink>
                      ) : null}
                    </div>
                    {meet.alreadyImported ? (
                      <span className="shrink-0 text-xs font-medium text-navy">
                        {copy.nearbyImported}
                      </span>
                    ) : (
                      <form action={importNearbyCompetition}>
                        <input type="hidden" name="name" value={meet.name} />
                        <input type="hidden" name="date" value={meet.date} />
                        <input
                          type="hidden"
                          name="location"
                          value={meet.location}
                        />
                        <button
                          type="submit"
                          className="inline-flex h-11 items-center rounded-xl bg-navy px-3 text-xs font-medium text-white"
                        >
                          {copy.nearbyImport}
                        </button>
                      </form>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : null}

      {tab === "upcoming" || tab === "past" ? (
        (tab === "upcoming" ? data.upcoming : data.past).length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted">
            {tab === "upcoming" ? copy.emptyUpcoming : copy.emptyPast}
          </p>
        ) : (
          <div className="flex flex-col gap-4">
            {(tab === "upcoming" ? data.upcoming : data.past).map(
              (competition) => (
                <CompetitionCard
                  key={competition.id}
                  competition={competition}
                  variant={tab}
                  athletes={data.athletes}
                />
              ),
            )}
          </div>
        )
      ) : null}
    </div>
  );
}
