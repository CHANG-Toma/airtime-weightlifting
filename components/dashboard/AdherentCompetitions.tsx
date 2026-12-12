"use client";

import {
  useEffect,
  useId,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { dashboardCopy } from "@/components/dashboard/copy";
import { formatDate, formatKg } from "@/components/dashboard/format";
import { ExternalLink } from "@/components/ui/ExternalLink";
import {
  groupMeetsByDate,
  parseMeetLabel,
} from "@/lib/competitions/meet-label";
import type { getAdherentCompetitions } from "@/lib/data/adherent-competitions";
import { useIsClient } from "@/lib/hooks/use-is-client";

type Data = Awaited<ReturnType<typeof getAdherentCompetitions>>;
type ClubEntry = Data["clubUpcoming"][number];
type IdfMeet = Data["idf"][number];
type Tab = "club" | "results" | "idf";

type DetailSelection =
  | { kind: "club"; entry: ClubEntry; showResult: boolean }
  | { kind: "idf"; meet: IdfMeet };

function daysUntil(date: Date) {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const target = new Date(date);
  target.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - start.getTime()) / 86_400_000);
}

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

function statusLabel(status: ClubEntry["status"]) {
  const copy = dashboardCopy.adherent;
  if (status === "REGISTERED") return copy.competitionsStatusRegistered;
  if (status === "COMPLETED") return copy.competitionsStatusCompleted;
  return copy.competitionsStatusDraft;
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-[7.5rem_1fr] items-baseline gap-3 py-2.5">
      <p className="text-sm text-muted">{label}</p>
      <p className="text-sm font-medium text-ink">{value}</p>
    </div>
  );
}

function MetaChip({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex h-8 items-center rounded-lg bg-background px-2.5 text-xs font-medium text-ink">
      {children}
    </span>
  );
}

function AttemptCell({
  weight,
  ok,
}: {
  weight: number | null;
  ok: boolean | null;
}) {
  const copy = dashboardCopy.adherent;
  const verdict =
    ok === true
      ? copy.competitionsAttemptOk
      : ok === false
        ? copy.competitionsAttemptFail
        : copy.competitionsAttemptPending;

  return (
    <div
      className={`rounded-xl px-2 py-2 text-center ${
        ok === true
          ? "bg-navy/10 text-navy"
          : ok === false
            ? "bg-red-50 text-red-700"
            : "bg-background text-muted"
      }`}
    >
      <p className="font-display text-lg tabular-nums">
        {weight != null ? weight : "-"}
      </p>
      <p className="mt-0.5 text-xs font-medium uppercase tracking-wide">
        {verdict}
      </p>
    </div>
  );
}

function AttemptsBlock({ entry }: { entry: ClubEntry }) {
  const copy = dashboardCopy.adherent;
  const snatch = [entry.snatch1, entry.snatch2, entry.snatch3];
  const cleanJerk = [entry.cleanJerk1, entry.cleanJerk2, entry.cleanJerk3];
  const snatchOk = [entry.snatch1Ok, entry.snatch2Ok, entry.snatch3Ok];
  const cleanJerkOk = [
    entry.cleanJerk1Ok,
    entry.cleanJerk2Ok,
    entry.cleanJerk3Ok,
  ];
  const hasAny = [...snatch, ...cleanJerk].some((value) => value != null);

  if (!hasAny) {
    return (
      <p className="rounded-xl border border-dashed border-border px-3 py-4 text-center text-sm text-muted">
        {copy.competitionsNoAttempts}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="mb-2 text-sm font-medium text-ink">
          {copy.competitionsSnatch}
        </p>
        <div className="grid grid-cols-3 gap-2">
          {snatch.map((weight, index) => (
            <AttemptCell
              key={`snatch-${index}`}
              weight={weight}
              ok={snatchOk[index] ?? null}
            />
          ))}
        </div>
      </div>
      <div>
        <p className="mb-2 text-sm font-medium text-ink">
          {copy.competitionsCleanJerk}
        </p>
        <div className="grid grid-cols-3 gap-2">
          {cleanJerk.map((weight, index) => (
            <AttemptCell
              key={`cj-${index}`}
              weight={weight}
              ok={cleanJerkOk[index] ?? null}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function CompetitionDetailOverlay({
  selection,
  onClose,
}: {
  selection: DetailSelection;
  onClose: () => void;
}) {
  const copy = dashboardCopy.adherent;
  const titleId = useId();
  const mounted = useIsClient();
  const meetLabel =
    selection.kind === "idf" ? parseMeetLabel(selection.meet.name) : null;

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

  const title =
    selection.kind === "club"
      ? selection.entry.name
      : (meetLabel?.event ?? selection.meet.name);

  const support =
    selection.kind === "club"
      ? [
          selection.entry.location,
          selection.entry.category,
          !selection.showResult
            ? copy.competitionsDays(daysUntil(selection.entry.date))
            : null,
        ]
          .filter(Boolean)
          .join(" / ")
      : [meetLabel?.host, meetLabel?.plateau].filter(Boolean).join(" / ");

  if (!mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6">
      <button
        type="button"
        aria-label={copy.competitionsDetailClose}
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
                {title}
              </h2>
              {support ? (
                <p className="mt-1 text-sm text-muted">{support}</p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={copy.competitionsDetailClose}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border text-ink"
            >
              <CloseIcon />
            </button>
          </div>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5 sm:px-6">
          {selection.kind === "club" ? (
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap gap-2">
                <MetaChip>{formatDate(selection.entry.date)}</MetaChip>
                <MetaChip>{statusLabel(selection.entry.status)}</MetaChip>
                {selection.entry.declaredTotal != null ? (
                  <MetaChip>
                    {copy.competitionsDeclared}{" "}
                    {formatKg(selection.entry.declaredTotal)}
                  </MetaChip>
                ) : null}
                {selection.showResult &&
                selection.entry.resultTotal != null ? (
                  <MetaChip>
                    {copy.competitionsResult}{" "}
                    {formatKg(selection.entry.resultTotal)}
                  </MetaChip>
                ) : null}
              </div>

              {selection.entry.entryDeadline != null ||
              selection.entry.present != null ? (
                <div className="rounded-2xl border border-border bg-background px-4 py-1">
                  {selection.entry.entryDeadline ? (
                    <DetailRow
                      label={copy.competitionsDeadline}
                      value={formatDate(selection.entry.entryDeadline)}
                    />
                  ) : null}
                  {selection.entry.present != null ? (
                    <DetailRow
                      label={copy.competitionsPresence}
                      value={
                        selection.entry.present
                          ? copy.competitionsPresent
                          : copy.competitionsAbsent
                      }
                    />
                  ) : null}
                </div>
              ) : null}

              {selection.showResult ? (
                <section>
                  <p className="mb-3 text-sm font-medium text-ink">
                    {copy.competitionsAttempts}
                  </p>
                  <AttemptsBlock entry={selection.entry} />
                </section>
              ) : null}
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap gap-2">
                <MetaChip>
                  {formatDate(new Date(`${selection.meet.date}T12:00:00`))}
                </MetaChip>
                {selection.meet.distanceKm != null ? (
                  <MetaChip>
                    {copy.competitionsDistance(selection.meet.distanceKm)}
                  </MetaChip>
                ) : null}
                {selection.meet.kind ? (
                  <MetaChip>{selection.meet.kind}</MetaChip>
                ) : null}
                {selection.meet.status ? (
                  <MetaChip>{selection.meet.status}</MetaChip>
                ) : null}
              </div>

              <div className="rounded-2xl border border-border bg-background px-4 py-1">
                {meetLabel?.host ? (
                  <DetailRow
                    label={copy.competitionsHost}
                    value={meetLabel.host}
                  />
                ) : selection.meet.location ? (
                  <DetailRow
                    label={copy.competitionsHost}
                    value={selection.meet.location}
                  />
                ) : null}
                {meetLabel?.plateau ? (
                  <DetailRow
                    label={copy.competitionsPlateau}
                    value={meetLabel.plateau}
                  />
                ) : null}
              </div>

              {selection.meet.url ? (
                <ExternalLink
                  href={selection.meet.url}
                  className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-navy text-sm font-medium text-white"
                >
                  {copy.competitionsOpenFfhm}
                </ExternalLink>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}

function ClubCard({
  entry,
  showResult,
  onOpen,
}: {
  entry: ClubEntry;
  showResult: boolean;
  onOpen: () => void;
}) {
  const copy = dashboardCopy.adherent;
  const total = showResult ? entry.resultTotal : entry.declaredTotal;

  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        aria-label={`${copy.competitionsDetailOpen} : ${entry.name}`}
        className="flex w-full items-center gap-3 rounded-2xl border border-border bg-surface px-4 py-3 text-left transition active:bg-background"
      >
        <div className="min-w-0 flex-1">
          <p className="text-base font-medium text-ink">{entry.name}</p>
          <p className="mt-1 text-sm text-muted">
            {[
              formatDate(entry.date),
              entry.location,
              entry.category,
            ]
              .filter(Boolean)
              .join(" / ")}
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
        <ChevronIcon />
      </button>
    </li>
  );
}

function IdfCard({ meet, onOpen }: { meet: IdfMeet; onOpen: () => void }) {
  const copy = dashboardCopy.adherent;
  const label = parseMeetLabel(meet.name);

  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        aria-label={`${copy.competitionsDetailOpen} : ${label.event}`}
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
                ? copy.competitionsDistance(meet.distanceKm)
                : null,
              meet.kind || null,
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
  const [detail, setDetail] = useState<DetailSelection | null>(null);

  const filteredIdf = useMemo(() => {
    if (!clubFilter) return data.idf;
    return data.idf.filter((meet) => meet.location === clubFilter);
  }, [clubFilter, data.idf]);

  const idfGroups = useMemo(
    () => groupMeetsByDate(filteredIdf),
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
                <button
                  type="button"
                  onClick={() =>
                    setDetail({
                      kind: "club",
                      entry: next,
                      showResult: false,
                    })
                  }
                  aria-label={`${copy.competitionsDetailOpen} : ${next.name}`}
                  className="flex w-full items-start gap-3 rounded-2xl border border-border bg-surface px-5 py-5 text-left transition active:bg-background"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <p className="min-w-0 font-display text-xl tracking-tight text-ink">
                        {next.name}
                      </p>
                      <p className="shrink-0 rounded-xl bg-navy px-2.5 py-1.5 font-display text-xs uppercase tracking-tight text-white">
                        {copy.competitionsDays(daysUntil(next.date))}
                      </p>
                    </div>
                    <p className="mt-2 text-sm text-muted">
                      {[
                        formatDate(next.date),
                        next.location,
                        next.category,
                      ]
                        .filter(Boolean)
                        .join(" / ")}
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
                  <ChevronIcon />
                </button>
              ) : null}
              {restUpcoming.length > 0 ? (
                <ul className="space-y-2">
                  {restUpcoming.map((entry) => (
                    <ClubCard
                      key={entry.id}
                      entry={entry}
                      showResult={false}
                      onOpen={() =>
                        setDetail({
                          kind: "club",
                          entry,
                          showResult: false,
                        })
                      }
                    />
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
                <ClubCard
                  key={entry.id}
                  entry={entry}
                  showResult
                  onOpen={() =>
                    setDetail({
                      kind: "club",
                      entry,
                      showResult: true,
                    })
                  }
                />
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
                      <IdfCard
                        key={meet.externalKey}
                        meet={meet}
                        onOpen={() => setDetail({ kind: "idf", meet })}
                      />
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </section>
      ) : null}

      {detail ? (
        <CompetitionDetailOverlay
          selection={detail}
          onClose={() => setDetail(null)}
        />
      ) : null}
    </div>
  );
}
