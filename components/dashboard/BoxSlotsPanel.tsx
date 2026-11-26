"use client";

import { useActionState, useTransition } from "react";
import { reserveSlot, type BoxActionState } from "@/app/actions/box";
import { cancelReservation } from "@/app/actions/training";
import { dashboardCopy } from "@/components/dashboard/copy";

const initialState: BoxActionState = { ok: false, message: "" };

export type OpenSlot = {
  id: string;
  title?: string;
  notes?: string | null;
  startsAt: Date;
  endsAt?: Date;
  coachName: string;
  capacity: number;
  reserved: number;
  alreadyBooked: boolean;
};

function formatSlotStart(value: Date, endsAt?: Date) {
  const day = new Intl.DateTimeFormat("fr-FR", {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(value);
  const time = new Intl.DateTimeFormat("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });
  if (!endsAt) return `${day} · ${time.format(value)}`;
  return `${day} · ${time.format(value)}–${time.format(endsAt)}`;
}

export function BoxSlotsPanel({
  slots,
  title,
  support,
}: {
  slots: OpenSlot[];
  title?: string;
  support?: string;
}) {
  const [state, action, pending] = useActionState(reserveSlot, initialState);
  const [cancelPending, startCancel] = useTransition();
  const box = dashboardCopy.box;
  const training = dashboardCopy.training;

  if (slots.length === 0) {
    return (
      <p className="mt-3 text-sm text-muted">{training.empty}</p>
    );
  }

  return (
    <div className="mt-3 space-y-2">
      {title ? (
        <div className="mb-1">
          <p className="font-display text-xs uppercase tracking-[0.12em] text-navy">
            {title}
          </p>
          {support ? (
            <p className="mt-1 text-sm text-muted">{support}</p>
          ) : null}
        </div>
      ) : null}
      {state.message ? (
        <p
          className={`text-sm ${state.ok ? "text-navy" : "text-red-700"}`}
          role="status"
        >
          {state.message}
        </p>
      ) : null}
      <ul className="space-y-2">
        {slots.map((slot) => (
          <li
            key={slot.id}
            className={`rounded-2xl border px-4 py-3 ${
              slot.alreadyBooked
                ? "border-navy/30 bg-navy/5"
                : "border-border bg-surface"
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-medium text-ink">
                  {slot.title ?? "Séance"}
                </p>
                <p className="text-sm text-muted">
                  {formatSlotStart(slot.startsAt, slot.endsAt)}
                </p>
                <p className="mt-0.5 text-xs text-muted">
                  {training.coach} {slot.coachName} · {slot.reserved}/
                  {slot.capacity} {box.places}
                </p>
                {slot.notes ? (
                  <p className="mt-1 text-xs text-muted">{slot.notes}</p>
                ) : null}
              </div>
              {slot.alreadyBooked ? (
                <div className="flex flex-col items-end gap-2">
                  <span className="text-xs font-medium text-navy">
                    {training.reserved}
                  </span>
                  <button
                    type="button"
                    disabled={cancelPending}
                    onClick={() => {
                      const formData = new FormData();
                      formData.set("slotId", slot.id);
                      startCancel(() => cancelReservation(formData));
                    }}
                    className="text-xs text-muted underline-offset-2 hover:underline"
                  >
                    {training.cancel}
                  </button>
                </div>
              ) : slot.reserved >= slot.capacity ? (
                <span className="text-xs text-muted">{box.full}</span>
              ) : (
                <form action={action}>
                  <input type="hidden" name="slotId" value={slot.id} />
                  <button
                    type="submit"
                    disabled={pending}
                    className="inline-flex h-11 min-w-[7rem] items-center justify-center rounded-xl bg-navy px-4 text-sm font-medium text-white disabled:opacity-60"
                  >
                    {pending ? box.reserving : training.reserve}
                  </button>
                </form>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
