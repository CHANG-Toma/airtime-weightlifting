"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  deleteTrainingSlot,
  deleteWorkoutBlock,
} from "@/app/actions/training";
import { TrainingSlotForm } from "@/components/dashboard/TrainingSlotForm";
import { WorkoutBlockForm } from "@/components/dashboard/WorkoutBlockForm";
import { dashboardCopy } from "@/components/dashboard/copy";
import { exerciseLabels } from "@/lib/data/dashboard";
import type { getCoachTrainingBoard } from "@/lib/data/dashboard";
import { useIsClient } from "@/lib/hooks/use-is-client";

type Data = Awaited<ReturnType<typeof getCoachTrainingBoard>>;
type Slot = Data["upcoming"][number];

function toDateKey(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parseDateKey(key: string) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function formatSlotWhen(startsAt: Date, endsAt: Date) {
  const time = new Intl.DateTimeFormat("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${time.format(startsAt)}–${time.format(endsAt)}`;
}

function formatSelectedDay(key: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(parseDateKey(key));
}

function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function addMonths(date: Date, delta: number) {
  return new Date(date.getFullYear(), date.getMonth() + delta, 1);
}

function addDays(date: Date, delta: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + delta);
  return next;
}

function startOfWeekMonday(date: Date) {
  const value = new Date(date);
  const day = (value.getDay() + 6) % 7;
  value.setDate(value.getDate() - day);
  value.setHours(0, 0, 0, 0);
  return value;
}

function daysInMonthGrid(month: Date) {
  const first = startOfMonth(month);
  const startWeekday = (first.getDay() + 6) % 7;
  const daysCount = new Date(
    month.getFullYear(),
    month.getMonth() + 1,
    0,
  ).getDate();
  const cells: Array<Date | null> = [];
  for (let i = 0; i < startWeekday; i += 1) cells.push(null);
  for (let day = 1; day <= daysCount; day += 1) {
    cells.push(new Date(month.getFullYear(), month.getMonth(), day));
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

function weekDays(selectedKey: string) {
  const start = startOfWeekMonday(parseDateKey(selectedKey));
  return Array.from({ length: 7 }, (_, index) => addDays(start, index));
}

export function CoachTraining({
  data,
  coachName,
}: {
  data: Data;
  coachName: string;
}) {
  const copy = dashboardCopy.trainingPage;
  const overlayTitleId = useId();
  const mounted = useIsClient();
  const allSlots = useMemo(
    () => [...data.upcoming, ...data.past],
    [data.past, data.upcoming],
  );

  const todayKey = toDateKey(new Date());
  const [monthOpen, setMonthOpen] = useState(false);
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [selectedKey, setSelectedKey] = useState(todayKey);
  const [createOpen, setCreateOpen] = useState(false);
  const [createDate, setCreateDate] = useState(todayKey);

  const slotsByDay = useMemo(() => {
    const map = new Map<string, Slot[]>();
    for (const slot of allSlots) {
      const key = toDateKey(slot.startsAt);
      const list = map.get(key) ?? [];
      list.push(slot);
      map.set(key, list);
    }
    return map;
  }, [allSlots]);

  const selectedSlots = slotsByDay.get(selectedKey) ?? [];
  const monthLabel = new Intl.DateTimeFormat("fr-FR", {
    month: "long",
    year: "numeric",
  }).format(month);
  const cells = daysInMonthGrid(month);
  const stripDays = weekDays(selectedKey);

  function openCreate(dateKey: string) {
    setSelectedKey(dateKey);
    setCreateDate(dateKey);
    setCreateOpen(true);
  }

  function selectDay(dateKey: string) {
    setSelectedKey(dateKey);
    setMonth(startOfMonth(parseDateKey(dateKey)));
    setMonthOpen(false);
  }

  function shiftWeek(delta: number) {
    selectDay(toDateKey(addDays(parseDateKey(selectedKey), delta * 7)));
  }

  useEffect(() => {
    if (!createOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setCreateOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [createOpen]);

  return (
    <div className="flex flex-col gap-4 animate-rise">
      <div>
        <h1 className="font-display text-2xl uppercase tracking-tight text-ink">
          {copy.title}
        </h1>
        <p className="mt-1 text-sm text-muted">{copy.support}</p>
      </div>

      <section className="overflow-hidden rounded-3xl border border-border bg-surface shadow-[0_18px_50px_-36px_rgba(26,43,74,0.45)]">
        <div className="border-b border-border px-3 pt-3 pb-3 sm:px-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => shiftWeek(-1)}
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-lg text-muted transition-colors hover:bg-background hover:text-ink"
              aria-label={copy.weekPrev}
            >
              ‹
            </button>

            <div className="flex min-w-0 flex-1 flex-col items-center justify-center gap-1 sm:flex-row sm:gap-2">
              <p className="truncate font-display text-xs uppercase tracking-[0.14em] text-navy">
                {monthLabel}
              </p>
              <div className="flex items-center gap-1">
                {selectedKey !== todayKey ? (
                  <button
                    type="button"
                    onClick={() => selectDay(todayKey)}
                    className="inline-flex h-9 cursor-pointer items-center rounded-full border border-navy/30 bg-navy/5 px-3 text-xs font-medium text-navy transition-colors hover:bg-navy hover:text-white"
                  >
                    {copy.today}
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => setMonthOpen((open) => !open)}
                  className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl transition-colors ${
                    monthOpen
                      ? "bg-navy text-white"
                      : "text-muted hover:bg-background hover:text-navy"
                  }`}
                  aria-label={copy.openMonth}
                  aria-expanded={monthOpen}
                >
                  <CalendarIcon />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => shiftWeek(1)}
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-lg text-muted transition-colors hover:bg-background hover:text-ink"
                aria-label={copy.weekNext}
              >
                ›
              </button>
              <button
                type="button"
                onClick={() => openCreate(selectedKey)}
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl bg-navy text-lg font-medium text-white transition-transform hover:bg-navy-soft active:scale-95"
                aria-label={copy.createTitle}
              >
                +
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1">
            {stripDays.map((day) => {
              const key = toDateKey(day);
              const selected = key === selectedKey;
              const isToday = key === todayKey;
              const hasSlots = (slotsByDay.get(key)?.length ?? 0) > 0;
              const weekday = new Intl.DateTimeFormat("fr-FR", {
                weekday: "short",
              })
                .format(day)
                .replace(".", "")
                .slice(0, 3)
                .toUpperCase();

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => selectDay(key)}
                  onDoubleClick={() => openCreate(key)}
                  className={`flex min-h-[4.25rem] cursor-pointer flex-col items-center justify-center rounded-2xl px-1 py-2 transition-all duration-200 ${
                    selected
                      ? "bg-navy text-white shadow-sm scale-[1.02]"
                      : isToday
                        ? "bg-navy/8 text-navy"
                        : "text-muted hover:bg-background hover:text-ink"
                  }`}
                >
                  <span className="text-xs tracking-[0.08em] uppercase opacity-70">
                    {weekday}
                  </span>
                  <span className="mt-1 font-display text-xl leading-none">
                    {day.getDate()}
                  </span>
                  <span
                    className={`mt-1.5 size-1.5 rounded-full transition-opacity ${
                      hasSlots
                        ? selected
                          ? "bg-white opacity-100"
                          : "bg-navy opacity-100"
                        : "opacity-0"
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Mois déroulé (optionnel) */}
        {monthOpen ? (
          <div className="animate-calendar-expand border-b border-border bg-background/70 px-4 py-4 sm:px-5">
            <div className="mb-3 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setMonth((current) => addMonths(current, -1))}
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-border text-ink"
                aria-label="Mois précédent"
              >
                ‹
              </button>
              <p className="font-display text-sm uppercase tracking-[0.12em] text-navy">
                {monthLabel}
              </p>
              <button
                type="button"
                onClick={() => setMonth((current) => addMonths(current, 1))}
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-border text-ink"
                aria-label="Mois suivant"
              >
                ›
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted">
              {["L", "M", "M", "J", "V", "S", "D"].map((label, index) => (
                <span key={`${label}-${index}`} className="py-1">
                  {label}
                </span>
              ))}
            </div>
            <div className="mt-1 grid grid-cols-7 gap-1">
              {cells.map((cell, index) => {
                if (!cell) {
                  return <div key={`empty-${index}`} className="h-11" />;
                }
                const key = toDateKey(cell);
                const selected = key === selectedKey;
                const isToday = key === todayKey;
                const hasSlots = (slotsByDay.get(key)?.length ?? 0) > 0;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => selectDay(key)}
                    className={`relative inline-flex h-11 cursor-pointer items-center justify-center rounded-xl text-sm transition-colors ${
                      selected
                        ? "bg-navy text-white"
                        : isToday
                          ? "border border-navy text-navy"
                          : "text-ink hover:bg-surface"
                    }`}
                  >
                    {cell.getDate()}
                    {hasSlots ? (
                      <span
                        className={`absolute bottom-1.5 size-1 rounded-full ${
                          selected ? "bg-white" : "bg-navy"
                        }`}
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* Séance du jour — zone principale */}
        <div
          key={selectedKey}
          className="animate-day-swap px-4 py-5 sm:px-5 sm:py-6"
        >
          <p className="text-xs tracking-[0.14em] text-muted uppercase">
            {copy.dayPlan}
          </p>
          <h2 className="mt-1 font-display text-2xl uppercase tracking-tight text-ink">
            {formatSelectedDay(selectedKey)}
          </h2>

          {selectedSlots.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-border px-4 py-10 text-center">
              <p className="text-sm text-muted">{copy.noDay}</p>
              <button
                type="button"
                onClick={() => openCreate(selectedKey)}
                className="mt-4 inline-flex h-11 cursor-pointer items-center rounded-full bg-navy px-5 text-sm font-medium text-white transition-transform hover:bg-navy-soft active:scale-95"
              >
                + {copy.createShort}
              </button>
            </div>
          ) : (
            <ul className="mt-5 flex flex-col gap-3">
              {selectedSlots.map((slot, index) => {
                const canDelete = slot.startsAt >= new Date();
                return (
                  <li
                    key={slot.id}
                    className="rounded-2xl border border-border bg-background p-4 transition-shadow hover:shadow-[0_12px_32px_-24px_rgba(26,43,74,0.5)]"
                    style={{ animationDelay: `${index * 60}ms` }}
                  >
                    <div className="min-w-0">
                      <h3 className="truncate text-lg font-medium text-ink">
                        {slot.title}
                      </h3>
                      <p className="mt-1 text-sm text-muted">
                        {formatSlotWhen(slot.startsAt, slot.endsAt)}
                      </p>
                      <p className="mt-1 text-sm text-muted">
                        {copy.coach} {slot.coachName}
                      </p>
                    </div>

                    {slot.reservations.length > 0 ? (
                      <p className="mt-3 text-sm text-ink">
                        {slot.reservations.map((r) => r.user.name).join(" · ")}
                      </p>
                    ) : null}

                    <div className="mt-4 border-t border-border pt-3">
                      <p className="text-xs tracking-[0.14em] text-muted uppercase">
                        {copy.program}
                      </p>
                      {slot.workoutBlocks.length === 0 ? (
                        <p className="mt-2 text-sm text-muted">{copy.noBlocks}</p>
                      ) : (
                        <ul className="mt-2 space-y-2">
                          {slot.workoutBlocks.map((block, blockIndex) => (
                            <li
                              key={block.id}
                              className="flex items-start justify-between gap-2 rounded-xl bg-surface px-3 py-2.5"
                            >
                              <div className="min-w-0">
                                <p className="text-sm font-medium text-ink">
                                  {blockIndex + 1}.{" "}
                                  {exerciseLabels[block.exercise]} ·{" "}
                                  {block.pctOfMax}%
                                </p>
                                <p className="text-xs text-muted">
                                  {block.sets} × {block.reps}
                                  {block.coachingTip
                                    ? ` · ${block.coachingTip}`
                                    : ""}
                                </p>
                              </div>
                              {canDelete ? (
                                <form action={deleteWorkoutBlock}>
                                  <input
                                    type="hidden"
                                    name="blockId"
                                    value={block.id}
                                  />
                                  <button
                                    type="submit"
                                    className="cursor-pointer text-xs text-muted underline-offset-2 hover:underline"
                                  >
                                    {copy.deleteBlock}
                                  </button>
                                </form>
                              ) : null}
                            </li>
                          ))}
                        </ul>
                      )}
                      {canDelete ? <WorkoutBlockForm slotId={slot.id} /> : null}
                    </div>

                    {canDelete ? (
                      <form action={deleteTrainingSlot} className="mt-3">
                        <input type="hidden" name="slotId" value={slot.id} />
                        <button
                          type="submit"
                          className="cursor-pointer text-sm text-muted underline-offset-2 hover:underline"
                        >
                          {copy.delete}
                        </button>
                      </form>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      {mounted && createOpen
        ? createPortal(
            <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6">
              <button
                type="button"
                aria-label={copy.closeOverlay}
                className="absolute inset-0 cursor-pointer bg-ink/45 transition-opacity"
                onClick={() => setCreateOpen(false)}
              />
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby={overlayTitleId}
                className="animate-day-swap relative z-10 max-h-[min(92dvh,40rem)] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-surface p-5 shadow-xl sm:rounded-3xl sm:p-6"
              >
                <div className="mb-4 flex items-start justify-between gap-3">
                  <h3
                    id={overlayTitleId}
                    className="font-display text-xl uppercase tracking-tight text-ink"
                  >
                    {copy.createTitle}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setCreateOpen(false)}
                    className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl text-muted hover:bg-background hover:text-ink"
                    aria-label={copy.closeOverlay}
                  >
                    ×
                  </button>
                </div>
                <TrainingSlotForm
                  key={`${createDate}-open`}
                  defaultCoach={coachName}
                  defaultDate={createDate}
                  onSuccess={() => setCreateOpen(false)}
                />
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}

function CalendarIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden
    >
      <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
      <path d="M8 3.5V7M16 3.5V7M3.5 10h17" />
    </svg>
  );
}
