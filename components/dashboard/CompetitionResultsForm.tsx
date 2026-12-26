"use client";

import { useActionState } from "react";
import {
  saveCompetitionResults,
  type ResultActionState,
} from "@/app/actions/results";
import { fieldClass, labelClass, submitClass } from "@/components/dashboard/forms";

const initialState: ResultActionState = { ok: false, message: "" };

type AttemptDefaults = {
  snatch1?: number | null;
  snatch2?: number | null;
  snatch3?: number | null;
  cleanJerk1?: number | null;
  cleanJerk2?: number | null;
  cleanJerk3?: number | null;
  snatch1Ok?: boolean | null;
  snatch2Ok?: boolean | null;
  snatch3Ok?: boolean | null;
  cleanJerk1Ok?: boolean | null;
  cleanJerk2Ok?: boolean | null;
  cleanJerk3Ok?: boolean | null;
};

type Props = {
  entryId: string;
  athleteName: string;
  defaults?: AttemptDefaults;
  /** Sans wrapper details (déjà dans un parent). */
  embedded?: boolean;
};

function AttemptInputs({
  prefix,
  label,
  defaults,
}: {
  prefix: "snatch" | "cleanJerk";
  label: string;
  defaults?: AttemptDefaults;
}) {
  const keys = [`${prefix}1`, `${prefix}2`, `${prefix}3`] as const;
  return (
    <div>
      <p className="mb-1.5 text-xs text-muted">{label}</p>
      <div className="grid grid-cols-3 gap-2">
        {keys.map((key, index) => {
          const okKey = `${key}Ok` as keyof AttemptDefaults;
          return (
            <div key={key} className="space-y-1">
              <label className="block">
                <span className="sr-only">
                  {label} essai {index + 1}
                </span>
                <input
                  name={key}
                  type="number"
                  inputMode="decimal"
                  step="0.5"
                  min="0"
                  placeholder={`E${index + 1}`}
                  defaultValue={defaults?.[key] ?? ""}
                  className={`${fieldClass} text-center`}
                />
              </label>
              <label className="flex h-9 items-center justify-center gap-1.5 border border-border text-xs text-ink">
                <input
                  type="checkbox"
                  name={okKey}
                  value="true"
                  defaultChecked={defaults?.[okKey] === true}
                  className="size-4"
                />
                Bon
              </label>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function CompetitionResultsForm({
  entryId,
  athleteName,
  defaults,
  embedded = false,
}: Props) {
  const [state, action, pending] = useActionState(
    saveCompetitionResults,
    initialState,
  );

  const form = (
    <form
      action={action}
      className={`space-y-3 ${embedded ? "px-0 pb-1 pt-2" : "px-4 pb-4"}`}
    >
      <input type="hidden" name="entryId" value={entryId} />
      {!embedded ? (
        <p className="text-xs text-muted">Résultats / {athleteName}</p>
      ) : null}
      <AttemptInputs prefix="snatch" label="Arraché (3 essais)" defaults={defaults} />
      <AttemptInputs
        prefix="cleanJerk"
        label="Épaulé-jeté (3 essais)"
        defaults={defaults}
      />
      <p className={labelClass}>
        Case Bon = essai réussi. Total = meilleurs réussis.
      </p>
      {state.message ? (
        <p
          className={`text-sm ${state.ok ? "text-navy" : "text-red-700"}`}
          role="status"
        >
          {state.message}
        </p>
      ) : null}
      <button type="submit" disabled={pending} className={submitClass}>
        {pending ? "…" : "Enregistrer les essais"}
      </button>
    </form>
  );

  if (embedded) return form;

  return (
    <details className="border-t border-border bg-background">
      <summary className="cursor-pointer px-4 py-3 text-sm text-ink">
        Résultats / {athleteName}
      </summary>
      {form}
    </details>
  );
}
