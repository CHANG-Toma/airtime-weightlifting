"use client";

import { useTransition } from "react";
import { setEntryPresence } from "@/app/actions/competition-session";
import { dashboardCopy } from "@/components/dashboard/copy";
import { formatKg } from "@/components/dashboard/format";

type Entry = {
  id: string;
  present: boolean | null;
  category: string | null;
  declaredTotal: number | null;
  user: { name: string };
};

export function SessionPresenceList({
  entries,
  onContinue,
}: {
  entries: Entry[];
  onContinue?: () => void;
}) {
  const copy = dashboardCopy.sessionPage;
  const [pending, startTransition] = useTransition();

  if (entries.length === 0) {
    return <p className="text-sm text-muted">{copy.noRegistered}</p>;
  }

  const marked = entries.filter((e) => e.present != null).length;
  const present = entries.filter((e) => e.present === true).length;
  const allMarked = marked === entries.length;

  function mark(entryId: string, presentValue: boolean) {
    const formData = new FormData();
    formData.set("entryId", entryId);
    formData.set("present", presentValue ? "true" : "false");
    startTransition(() => setEntryPresence(formData));
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted">{copy.stepPresenceHint}</p>
      <div className="flex items-center justify-between gap-3 text-sm">
        <p className="font-medium text-ink">
          {copy.presentCount(present, entries.length)}
        </p>
        <p className="text-muted">{copy.markedCount(marked, entries.length)}</p>
      </div>

      <ul className="flex flex-col gap-2">
        {entries.map((entry) => {
          const selectedPresent = entry.present === true;
          const selectedAbsent = entry.present === false;
          return (
            <li
              key={entry.id}
              className={`rounded-2xl border bg-surface p-3 ${
                entry.present == null
                  ? "border-navy/30"
                  : selectedPresent
                    ? "border-navy/40"
                    : "border-border opacity-70"
              }`}
            >
              <div className="mb-3 min-w-0">
                <p className="truncate text-base font-medium text-ink">
                  {entry.user.name}
                </p>
                <p className="text-sm text-muted">
                  {entry.category ?? "—"}
                  {entry.declaredTotal != null
                    ? ` · ${formatKg(entry.declaredTotal)}`
                    : ""}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => mark(entry.id, true)}
                  className={`inline-flex h-12 items-center justify-center rounded-xl text-sm font-medium disabled:opacity-60 ${
                    selectedPresent
                      ? "bg-navy text-white"
                      : "border border-border bg-background text-ink"
                  }`}
                >
                  {copy.present}
                </button>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => mark(entry.id, false)}
                  className={`inline-flex h-12 items-center justify-center rounded-xl text-sm font-medium disabled:opacity-60 ${
                    selectedAbsent
                      ? "bg-ink/80 text-white"
                      : "border border-border bg-background text-ink"
                  }`}
                >
                  {copy.absent}
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      {onContinue ? (
        <button
          type="button"
          disabled={!allMarked || present === 0}
          onClick={onContinue}
          className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-navy text-sm font-medium text-white disabled:opacity-40"
        >
          {copy.next}
        </button>
      ) : null}
    </div>
  );
}
