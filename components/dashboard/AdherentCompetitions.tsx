"use client";

import { useMemo, useState } from "react";
import { dashboardCopy } from "@/components/dashboard/copy";
import { formatDate } from "@/components/dashboard/format";
import { ExternalLink } from "@/components/ui/ExternalLink";
import type { getAdherentCompetitions } from "@/lib/data/adherent-competitions";

type Data = Awaited<ReturnType<typeof getAdherentCompetitions>>;
type ClubEntry = Data["clubUpcoming"][number];
type IdfMeet = Data["idf"][number];
type Tab = "club" | "results" | "idf";

function daysUntil(date: Date) {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const target = new Date(date);
  target.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - start.getTime()) / 86_400_000);
}

/** Affiche le dernier segment utile du libellé Scoresheet. */
function shortMeetName(name: string) {
  const parts = name
    .split(" - ")
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length <= 1) return name;
  const last = parts[parts.length - 1] ?? name;
  const before = parts[parts.length - 2];
  if (/^plateau/i.test(last) && before) return `${before} / ${last}`;
  if (parts.length >= 3) return parts.slice(2).join(" / ");
  return last;
}

function groupIdfByDate(meets: IdfMeet[]) {
  const groups = new Map<string, IdfMeet[]>();
  for (const meet of meets) {
    const list = groups.get(meet.date) ?? [];
    list.push(meet);
    groups.set(meet.date, list);
  }
  return [...groups.entries()].map(([date, items]) => ({ date, items }));
}

function ClubCard({
  entry,
  showResult,
}: {
  entry: ClubEntry;
  showResult: boolean;
}) {
  const copy = dashboardCopy.adherent;
  const total = showResult ? entry.resultTotal : entry.declaredTotal;

  return (
    <li className="rounded-2xl border border-border bg-surface px-4 py-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-base font-medium text-ink">{entry.name}</p>
          <p className="mt-1 text-sm text-muted">
            {formatDate(entry.date)}
            {entry.location ? ` / ${entry.location}` : ""}
            {entry.category ? ` / ${entry.category}` : ""}
          </p>
        </div>
        {total != null ? (
          <p className="shrink-0 font-display text-xl tabular-nums text-navy">
            {total}
            <span className="ml-1 text-xs font-sans text-muted">{copy.kg}</span>
          </p>
        ) : !showResult ? (
          <p className="shrink-0 text-xs font-medium text-navy">
            {copy.competitionsDays(daysUntil(entry.date))}
          </p>
        ) : null}
      </div>
    </li>
  );
}

function IdfCard({ meet }: { meet: IdfMeet }) {
  const copy = dashboardCopy.adherent;

  return (
    <li className="rounded-2xl border border-border bg-surface px-4 py-3">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-base font-medium text-ink">
            {shortMeetName(meet.name)}
          </p>
          <p className="mt-1 text-xs text-muted">
            {[
              meet.distanceKm != null
                ? copy.competitionsDistance(meet.distanceKm)
                : null,
              meet.kind || null,
            ]
              .filter(Boolean)
              .join(" / ")}
          </p>
        </div>
        {meet.url ? (
          <ExternalLink
            href={meet.url}
            className="inline-flex h-11 shrink-0 items-center px-2 text-sm font-medium text-navy underline-offset-2 hover:underline"
          >
            {copy.competitionsOpenFfhm}
          </ExternalLink>
        ) : null}
      </div>
    </li>
  );
}

export function AdherentCompetitions({ data }: { data: Data }) {
  const copy = dashboardCopy.adherent;
  const next = data.clubUpcoming[0] ?? null;
  const restUpcoming = data.clubUpcoming.slice(1);

  const [tab, setTab] = useState<Tab>(() =>
    data.clubUpcoming.length > 0 ? "club" : "idf",
  );
  const [clubFilter, setClubFilter] = useState<string | null>(
    () => data.clubs[0]?.name ?? null,
  );

  const filteredIdf = useMemo(() => {
    if (!clubFilter) return data.idf;
    return data.idf.filter((meet) => meet.location === clubFilter);
  }, [clubFilter, data.idf]);

  const idfGroups = useMemo(
    () => groupIdfByDate(filteredIdf),
    [filteredIdf],
  );

  const tabs = [
    {
      id: "club" as const,
      label: copy.competitionsTabClub,
      count: data.clubUpcoming.length,
    },
    {
      id: "results" as const,
      label: copy.competitionsTabResults,
      count: data.clubPast.length,
    },
    {
      id: "idf" as const,
      label: copy.competitionsTabIdf,
      count: clubFilter
        ? data.idf.filter((meet) => meet.location === clubFilter).length
        : data.idf.length,
    },
  ];

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-5 animate-rise">
      <header>
        <h1 className="font-display text-2xl uppercase tracking-tight text-ink">
          {copy.competitionsPageTitle}
        </h1>
      </header>

      <div
        role="tablist"
        aria-label={copy.competitionsPageTitle}
        className="grid grid-cols-3 gap-1.5 rounded-2xl border border-border bg-surface p-1.5"
      >
        {tabs.map((item) => {
          const active = item.id === tab;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(item.id)}
              className={`inline-flex h-12 flex-col items-center justify-center rounded-xl px-1 text-xs font-medium sm:text-sm ${
                active ? "bg-navy text-white" : "text-ink"
              }`}
            >
              <span>{item.label}</span>
              <span className={active ? "text-white/70" : "text-muted"}>
                {item.count}
              </span>
            </button>
          );
        })}
      </div>

      {tab === "club" ? (
        <section className="flex flex-col gap-3">
          {data.clubUpcoming.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted">
              {copy.competitionsEmptyUpcoming}
            </p>
          ) : (
            <>
              {next ? (
                <div className="rounded-2xl border border-border bg-surface px-5 py-5">
                  <div className="flex items-start justify-between gap-3">
                    <p className="min-w-0 font-display text-xl uppercase tracking-tight text-ink">
                      {next.name}
                    </p>
                    <p className="shrink-0 rounded-xl bg-navy px-2.5 py-1.5 font-display text-xs uppercase tracking-tight text-white">
                      {copy.competitionsDays(daysUntil(next.date))}
                    </p>
                  </div>
                  <p className="mt-2 text-sm text-muted">
                    {formatDate(next.date)}
                    {next.location ? ` / ${next.location}` : ""}
                    {next.category ? ` / ${next.category}` : ""}
                  </p>
                  {next.declaredTotal != null ? (
                    <p className="mt-4 font-display text-4xl tabular-nums tracking-tight text-navy">
                      {next.declaredTotal}
                      <span className="ml-2 text-sm font-sans font-medium text-muted">
                        {copy.kg}
                      </span>
                    </p>
                  ) : null}
                </div>
              ) : null}
              {restUpcoming.length > 0 ? (
                <ul className="space-y-2">
                  {restUpcoming.map((entry) => (
                    <ClubCard key={entry.id} entry={entry} showResult={false} />
                  ))}
                </ul>
              ) : null}
            </>
          )}
        </section>
      ) : null}

      {tab === "results" ? (
        <section>
          {data.clubPast.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted">
              {copy.competitionsEmptyPast}
            </p>
          ) : (
            <ul className="space-y-2">
              {data.clubPast.map((entry) => (
                <ClubCard key={entry.id} entry={entry} showResult />
              ))}
            </ul>
          )}
        </section>
      ) : null}

      {tab === "idf" ? (
        <section className="flex flex-col gap-4">
          {data.clubs.length > 0 ? (
            <div
              role="listbox"
              aria-label={copy.competitionsFilterLabel}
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
                {copy.competitionsFilterAll}
              </button>
              {data.clubs.map((club) => {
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

          {data.idfShowingRecent && clubFilter == null ? (
            <p className="text-sm text-muted">{copy.competitionsIdfRecentNote}</p>
          ) : null}

          {data.idf.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted">
              {data.nearbyMeta.source === "live"
                ? copy.competitionsIdfEmptyLive
                : copy.competitionsEmptyIdf}
            </p>
          ) : filteredIdf.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted">
              {copy.competitionsEmptyFilter}
            </p>
          ) : (
            <div className="flex flex-col gap-4">
              {idfGroups.map((group) => (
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
                      <IdfCard key={meet.externalKey} meet={meet} />
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </section>
      ) : null}
    </div>
  );
}
