"use client";

import { useMemo, useState } from "react";
import { deleteTrainingSlot } from "@/app/actions/training";
import { TrainingSlotForm } from "@/components/dashboard/TrainingSlotForm";
import { dashboardCopy } from "@/components/dashboard/copy";
import { fieldClass, labelClass } from "@/components/dashboard/forms";
import type { getCoachTrainingBoard } from "@/lib/data/dashboard";

type Data = Awaited<ReturnType<typeof getCoachTrainingBoard>>;
type Slot = Data["upcoming"][number];

function toDateKey(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatSlotWhen(startsAt: Date, endsAt: Date) {
  const time = new Intl.DateTimeFormat("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${time.format(startsAt)}–${time.format(endsAt)}`;
}

function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function addMonths(date: Date, delta: number) {
  return new Date(date.getFullYear(), date.getMonth() + delta, 1);
}

function daysInMonthGrid(month: Date) {
  const first = startOfMonth(month);
  const startWeekday = (first.getDay() + 6) % 7; // Monday-first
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

export function CoachTraining({
  data,
  coachName,
}: {
  data: Data;
  coachName: string;
}) {
  const copy = dashboardCopy.trainingPage;
  const allSlots = useMemo(
    () => [...data.upcoming, ...data.past],
    [data.past, data.upcoming],
  );

  const todayKey = toDateKey(new Date());
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [selectedKey, setSelectedKey] = useState(todayKey);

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

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <TrainingSlotForm defaultCoach={coachName} />

      <section className="rounded-2xl border border-border bg-surface p-4">
        <div className="flex flex-wrap items-end gap-3">
          <label className="min-w-0 flex-1">
            <span className={labelClass}>{copy.dateFilter}</span>
            <input
              type="date"
              value={selectedKey}
              onChange={(event) => {
                const value = event.target.value;
                if (!value) return;
                setSelectedKey(value);
                const [y, m] = value.split("-").map(Number);
                setMonth(new Date(y, m - 1, 1));
              }}
              className={`${fieldClass} h-12 rounded-xl text-base`}
            />
          </label>
          <button
            type="button"
            onClick={() => {
              setSelectedKey(todayKey);
              setMonth(startOfMonth(new Date()));
            }}
            className="inline-flex h-12 items-center rounded-xl border border-border px-4 text-sm font-medium text-ink"
          >
            {copy.today}
          </button>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setMonth((current) => addMonths(current, -1))}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border text-ink"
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
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border text-ink"
            aria-label="Mois suivant"
          >
            ›
          </button>
        </div>

        <div className="mt-3 grid grid-cols-7 gap-1 text-center text-xs text-muted">
          {["L", "M", "M", "J", "V", "S", "D"].map((label, index) => (
            <span key={`${label}-${index}`}>{label}</span>
          ))}
        </div>
        <div className="mt-1 grid grid-cols-7 gap-1">
          {cells.map((cell, index) => {
            if (!cell) {
              return <div key={`empty-${index}`} className="h-11" />;
            }
            const key = toDateKey(cell);
            const hasSlots = (slotsByDay.get(key)?.length ?? 0) > 0;
            const selected = key === selectedKey;
            const isToday = key === todayKey;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedKey(key)}
                className={`relative inline-flex h-11 items-center justify-center rounded-xl text-sm ${
                  selected
                    ? "bg-navy text-white"
                    : isToday
                      ? "border border-navy text-navy"
                      : "text-ink hover:bg-background"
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
      </section>

      <section>
        <h2 className="mb-3 font-display text-xs uppercase tracking-[0.14em] text-navy">
          {copy.calendar} · {selectedKey}
        </h2>
        {selectedSlots.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border px-4 py-6 text-sm text-muted">
            {copy.noDay}
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            {selectedSlots.map((slot) => {
              const canDelete = slot.startsAt >= new Date();
              return (
                <li
                  key={slot.id}
                  className="rounded-2xl border border-border bg-surface p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="truncate text-base font-medium text-ink">
                        {slot.title}
                      </h3>
                      <p className="mt-0.5 text-sm text-muted">
                        {formatSlotWhen(slot.startsAt, slot.endsAt)}
                      </p>
                      <p className="mt-1 text-sm text-muted">
                        {copy.coach} {slot.coachName}
                        {slot.openToBox ? ` · ${copy.openBox}` : ""}
                      </p>
                    </div>
                    <p className="shrink-0 rounded-full bg-navy/10 px-2.5 py-1 text-xs font-medium text-navy">
                      {slot._count.reservations}/{slot.capacity}
                    </p>
                  </div>
                  {slot.reservations.length > 0 ? (
                    <p className="mt-3 text-sm text-ink">
                      {slot.reservations.map((r) => r.user.name).join(" · ")}
                    </p>
                  ) : null}
                  {canDelete ? (
                    <form action={deleteTrainingSlot} className="mt-3">
                      <input type="hidden" name="slotId" value={slot.id} />
                      <button
                        type="submit"
                        className="text-sm text-muted underline-offset-2 hover:underline"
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
      </section>
    </div>
  );
}
