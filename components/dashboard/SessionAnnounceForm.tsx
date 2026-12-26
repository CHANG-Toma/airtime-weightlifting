"use client";

import { useActionState } from "react";
import {
  saveAnnouncedBars,
  type SessionActionState,
} from "@/app/actions/competition-session";
import { dashboardCopy } from "@/components/dashboard/copy";
import { formatKg } from "@/components/dashboard/format";
import { suggestAnnouncedBars } from "@/lib/analysis/prediction";

const initialState: SessionActionState = { ok: false, message: "" };

type Entry = {
  id: string;
  declaredTotal: number | null;
  snatch1: number | null;
  snatch2: number | null;
  snatch3: number | null;
  cleanJerk1: number | null;
  cleanJerk2: number | null;
  cleanJerk3: number | null;
  user: { name: string };
};

function hasSavedBars(entry: Entry) {
  return (
    entry.snatch1 != null ||
    entry.snatch2 != null ||
    entry.snatch3 != null ||
    entry.cleanJerk1 != null ||
    entry.cleanJerk2 != null ||
    entry.cleanJerk3 != null
  );
}

function BarRow({
  prefix,
  label,
  defaults,
  readOnly,
}: {
  prefix: "snatch" | "cleanJerk";
  label: string;
  defaults: Record<string, number | null>;
  readOnly?: boolean;
}) {
  const copy = dashboardCopy.sessionPage;
  return (
    <div>
      <p className="mb-2 text-sm font-medium text-ink">{label}</p>
      <div className="grid grid-cols-3 gap-2">
        {([1, 2, 3] as const).map((n) => {
          const key = `${prefix}${n}`;
          return (
            <label key={key} className="block">
              <span className="mb-1 block text-center text-xs text-muted">
                {copy.attemptShort}
                {n}
              </span>
              <input
                name={key}
                type="number"
                inputMode="decimal"
                step="0.5"
                min="0"
                defaultValue={defaults[key] ?? ""}
                readOnly={readOnly}
                className={`h-12 w-full rounded-xl border px-2 text-center text-base text-ink focus:outline-none ${
                  readOnly
                    ? "border-emerald-200 bg-emerald-50/60 text-ink/90"
                    : "border-border bg-background focus:border-navy"
                }`}
              />
            </label>
          );
        })}
      </div>
    </div>
  );
}

export function SessionAnnounceForm({ entry }: { entry: Entry }) {
  const [state, action, pending] = useActionState(
    saveAnnouncedBars,
    initialState,
  );
  const copy = dashboardCopy.sessionPage;
  const suggested = suggestAnnouncedBars(entry.declaredTotal);
  const saved = hasSavedBars(entry) || state.ok;

  const defaults = {
    snatch1: entry.snatch1 ?? suggested.snatch1,
    snatch2: entry.snatch2 ?? suggested.snatch2,
    snatch3: entry.snatch3 ?? suggested.snatch3,
    cleanJerk1: entry.cleanJerk1 ?? suggested.cleanJerk1,
    cleanJerk2: entry.cleanJerk2 ?? suggested.cleanJerk2,
    cleanJerk3: entry.cleanJerk3 ?? suggested.cleanJerk3,
  };

  return (
    <form
      action={action}
      className={`space-y-4 rounded-2xl border bg-surface p-4 ${
        saved ? "border-emerald-500/40 bg-emerald-50/40" : "border-border"
      }`}
    >
      <input type="hidden" name="entryId" value={entry.id} />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-base font-medium text-ink">
            {entry.user.name}
          </h3>
          <p className="text-sm text-muted">
            {copy.engagement} {formatKg(entry.declaredTotal)}
          </p>
        </div>
        {saved ? (
          <span
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white"
            role="status"
          >
            <span aria-hidden>✓</span>
            {copy.announceSaved}
          </span>
        ) : null}
      </div>
      {!saved ? (
        <p className="text-xs text-muted">{copy.suggested}</p>
      ) : null}
      <BarRow
        prefix="snatch"
        label={copy.snatch}
        defaults={defaults}
        readOnly={saved}
      />
      <BarRow
        prefix="cleanJerk"
        label={copy.cleanJerk}
        defaults={defaults}
        readOnly={saved}
      />

      {state.message && !state.ok ? (
        <p className="text-sm text-red-700" role="status">
          {state.message}
        </p>
      ) : null}
      {saved ? (
        <p className="text-center text-sm font-medium text-emerald-700" role="status">
          {copy.announceSavedDetail}
        </p>
      ) : (
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-navy text-sm font-medium text-white disabled:opacity-60"
        >
          {pending ? copy.announceSaving : copy.announceSave}
        </button>
      )}
    </form>
  );
}
