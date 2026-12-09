"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { EntryStatus } from "@prisma/client";
import { CompetitionCreateForm } from "@/components/dashboard/CompetitionCreateForm";
import { CompetitionRegisterForm } from "@/components/dashboard/CompetitionRegisterForm";
import { CompetitionResultsForm } from "@/components/dashboard/CompetitionResultsForm";
import { NearbyRegisterForm } from "@/components/dashboard/NearbyRegisterForm";
import { dashboardCopy } from "@/components/dashboard/copy";
import { formatDate, formatKg } from "@/components/dashboard/format";
import { ExternalLink } from "@/components/ui/ExternalLink";
import {
  groupMeetsByDate,
  parseMeetLabel,
} from "@/lib/competitions/meet-label";
import type { getCoachCompetitions } from "@/lib/data/dashboard";

type Data = Awaited<ReturnType<typeof getCoachCompetitions>>;
type Competition = Data["upcoming"][number];
type NearbyMeet = Data["nearby"][number];
type Tab = "upcoming" | "past" | "nearby";

const statusLabels: Record<EntryStatus, string> = {
  DRAFT: dashboardCopy.competitionsPage.statusDraft,
  REGISTERED: dashboardCopy.competitionsPage.statusRegistered,
  COMPLETED: dashboardCopy.competitionsPage.statusCompleted,
};

function CloseIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M6 6l12 12M18 6L6 18"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5 text-muted"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M9 6l6 6-6 6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-[7.5rem_1fr] items-baseline gap-3 py-2.5">
      <p className="text-sm text-muted">{label}</p>
      <p className="text-sm font-medium text-ink">{value}</p>
    </div>
  );
}

function MetaChip({ children }: { children: string }) {
  return (
    <span className="inline-flex h-8 items-center rounded-lg bg-background px-2.5 text-xs font-medium text-ink">
      {children}
    </span>
  );
}

function NearbyDetailModal({
  meet,
  athletes,
  onClose,
}: {
  meet: NearbyMeet;
  athletes: Data["athletes"];
  onClose: () => void;
}) {
  const copy = dashboardCopy.competitionsPage;
  const titleId = useId();
  const [mounted, setMounted] = useState(false);
  const label = parseMeetLabel(meet.name);
  const availableAthletes = athletes.filter(
    (athlete) => !meet.registeredUserIds.includes(athlete.id),
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  if (!mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6">
      <button
        type="button"
        aria-label={copy.nearbyDetailClose}
        className="absolute inset-0 bg-ink/45"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-10 flex max-h-[min(92dvh,40rem)] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-border bg-surface shadow-xl sm:rounded-3xl"
      >
        <header className="shrink-0 px-5 pb-3 pt-4 sm:px-6 sm:pt-5">
          <div className="mb-3 flex justify-center sm:hidden">
            <span
              className="h-1 w-10 rounded-full bg-border"
              aria-hidden="true"
            />
          </div>
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <h2
                id={titleId}
                className="font-display text-2xl leading-tight tracking-tight text-ink"
              >
                {label.event}
              </h2>
              <p className="mt-1 text-sm text-muted">
                {[label.host, label.plateau].filter(Boolean).join(" / ")}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={copy.nearbyDetailClose}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border text-ink"
            >
              <CloseIcon />
            </button>
          </div>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5 sm:px-6">
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap gap-2">
              <MetaChip>
                {formatDate(new Date(`${meet.date}T12:00:00`))}
              </MetaChip>
              {meet.distanceKm != null ? (
                <MetaChip>{copy.nearbyDistance(meet.distanceKm)}</MetaChip>
              ) : null}
              {meet.kind ? <MetaChip>{meet.kind}</MetaChip> : null}
              {meet.status ? <MetaChip>{meet.status}</MetaChip> : null}
              {meet.timing === "recent" ? (
                <MetaChip>{copy.nearbyRecentBadge}</MetaChip>
              ) : null}
            </div>

            <div className="rounded-2xl border border-border bg-background px-4 py-1">
              {(label.host ?? meet.location) ? (
                <DetailRow
                  label={copy.nearbyHost}
                  value={label.host ?? meet.location}
                />
              ) : null}
              {label.plateau ? (
                <DetailRow label={copy.nearbyPlateau} value={label.plateau} />
              ) : null}
              {meet.kind ? (
                <DetailRow label={copy.nearbyKind} value={meet.kind} />
              ) : null}
              <DetailRow
                label={copy.nearbyDate}
                value={formatDate(new Date(`${meet.date}T12:00:00`))}
              />
            </div>

            {meet.url ? (
              <ExternalLink
                href={meet.url}
                className="inline-flex h-12 w-full items-center justify-center rounded-xl border border-border text-sm font-medium text-navy"
              >
                {copy.nearbyOpenSource}
              </ExternalLink>
            ) : null}

            {meet.alreadyImported ? (
              <p className="rounded-xl bg-navy/10 px-3 py-3 text-center text-sm font-medium text-navy">
                {copy.nearbyImported}
              </p>
            ) : null}

            <div className="rounded-2xl border border-border bg-background px-4 py-4">
              <NearbyRegisterForm
                meet={{
                  name: meet.name,
                  date: meet.date,
                  location: meet.location,
                }}
                athletes={availableAthletes}
              />
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

function NearbyCard({
  meet,
  onOpen,
}: {
  meet: NearbyMeet;
  onOpen: () => void;
}) {
  const copy = dashboardCopy.competitionsPage;
  const label = parseMeetLabel(meet.name);

  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        aria-label={`${copy.nearbyDetailOpen} : ${label.event}`}
        className="flex w-full items-center gap-3 rounded-2xl border border-border bg-surface px-4 py-3 text-left transition active:bg-background"
      >
        <div className="min-w-0 flex-1">
          <p className="truncate text-base font-medium text-ink">
            {label.event}
          </p>
          <p className="mt-1 truncate text-xs text-muted">
            {[
              label.listLabel,
              meet.distanceKm != null
                ? copy.nearbyDistance(meet.distanceKm)
                : null,
              meet.kind || null,
              meet.alreadyImported ? copy.nearbyImported : null,
            ]
              .filter(Boolean)
              .join(" / ")}
          </p>
        </div>
        <ChevronIcon />
      </button>
    </li>
  );
}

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
            <h3 className="truncate font-display text-lg tracking-tight text-ink">
              {competition.name}
            </h3>
            <p className="mt-1 text-sm text-muted">
              {[
                formatDate(competition.date),
                competition.location,
              ]
                .filter(Boolean)
                .join(" / ")}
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
                    {[entry.category, statusLabels[entry.status]]
                      .filter(Boolean)
                      .join(" / ")}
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
            competitionDate={competition.date}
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
  const [clubFilter, setClubFilter] = useState<string | null>(
    () => data.nearbyClubs[0]?.name ?? null,
  );
  const [selectedMeet, setSelectedMeet] = useState<NearbyMeet | null>(null);

  const filteredNearby = useMemo(() => {
    if (!clubFilter) return data.nearby;
    return data.nearby.filter((meet) => meet.location === clubFilter);
  }, [clubFilter, data.nearby]);

  const nearbyGroups = useMemo(
    () => groupMeetsByDate(filteredNearby),
    [filteredNearby],
  );

  const selectedMeetLive = useMemo(() => {
    if (!selectedMeet) return null;
    return (
      data.nearby.find(
        (meet) => meet.externalKey === selectedMeet.externalKey,
      ) ?? selectedMeet
    );
  }, [data.nearby, selectedMeet]);

  return (
    <div className="flex flex-col gap-5 animate-rise">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl uppercase tracking-tight text-ink">
            {copy.title}
          </h1>
          <p className="mt-1 text-sm text-muted">{copy.support}</p>
        </div>
        <CompetitionCreateForm />
      </div>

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
        <section className="flex flex-col gap-4">
          <div>
            <p className="text-sm text-muted">{copy.nearbySupport}</p>
            <p className="mt-1 text-xs text-muted">
              {data.nearbyMeta.source === "live"
                ? copy.nearbyLive
                : copy.nearbyFallback}
            </p>
          </div>

          {data.nearbyClubs.length > 0 ? (
            <div
              role="listbox"
              aria-label={copy.nearbyFilterLabel}
              className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              <button
                type="button"
                role="option"
                aria-selected={clubFilter == null}
                onClick={() => setClubFilter(null)}
                className={`inline-flex h-11 shrink-0 items-center rounded-full px-4 text-sm font-medium ${
                  clubFilter == null
                    ? "bg-navy text-white"
                    : "border border-border bg-surface text-ink"
                }`}
              >
                {copy.nearbyFilterAll}
              </button>
              {data.nearbyClubs.map((club) => {
                const active = clubFilter === club.name;
                return (
                  <button
                    key={club.name}
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => setClubFilter(club.name)}
                    className={`inline-flex h-11 shrink-0 items-center rounded-full px-4 text-sm font-medium ${
                      active
                        ? "bg-navy text-white"
                        : "border border-border bg-surface text-ink"
                    }`}
                  >
                    {club.name}
                  </button>
                );
              })}
            </div>
          ) : null}

          {data.nearbyShowingRecent && clubFilter == null ? (
            <p className="text-sm text-muted">{copy.nearbyRecentNote}</p>
          ) : null}

          {data.nearby.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted">
              {data.nearbyMeta.source === "live"
                ? copy.nearbyEmptyLive
                : copy.emptyNearby}
            </p>
          ) : filteredNearby.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted">
              {copy.nearbyEmptyFilter}
            </p>
          ) : (
            <div className="flex flex-col gap-4">
              {nearbyGroups.map((group) => (
                <div key={group.date} className="flex flex-col gap-2">
                  <p className="text-sm font-medium text-ink">
                    {formatDate(new Date(`${group.date}T12:00:00`))}
                    {clubFilter == null ? (
                      <span className="ml-2 text-xs font-normal text-muted">
                        {group.items[0]?.location}
                      </span>
                    ) : null}
                  </p>
                  <ul className="space-y-2">
                    {group.items.map((meet) => (
                      <NearbyCard
                        key={meet.externalKey}
                        meet={meet}
                        onOpen={() => setSelectedMeet(meet)}
                      />
                    ))}
                  </ul>
                </div>
              ))}
            </div>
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

      {selectedMeetLive ? (
        <NearbyDetailModal
          meet={selectedMeetLive}
          athletes={data.athletes}
          onClose={() => setSelectedMeet(null)}
        />
      ) : null}
    </div>
  );
}
