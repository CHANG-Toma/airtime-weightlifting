"use client";

import { useEffect, useMemo, useState } from "react";
import { dashboardCopy } from "@/components/dashboard/copy";
import { ExternalLink } from "@/components/ui/ExternalLink";
import type { getFfhmCategoriesReference } from "@/lib/data/ffhm-reference";

type Data = Awaited<ReturnType<typeof getFfhmCategoriesReference>>;
type Gender = "Masculin" | "Féminin";

type FfhmCategoriesPanelProps = {
  data: Data;
  title?: string;
  support?: string;
  showScoresheetLink?: boolean;
  highlightedWeight?: string | null;
};

const labels = dashboardCopy.ffhmCategories;

const selectClassName =
  "h-12 w-full rounded-xl border border-border bg-surface px-3 text-base text-ink";

export function FfhmCategoriesPanel({
  data,
  title = labels.title,
  support = labels.support,
  showScoresheetLink = true,
  highlightedWeight = null,
}: FfhmCategoriesPanelProps) {
  const [gender, setGender] = useState<Gender>("Masculin");

  const ageRows = useMemo(
    () => data.age.filter((row) => row.gender === gender),
    [data.age, gender],
  );
  const weightRows = useMemo(
    () => data.weight.filter((row) => row.gender === gender),
    [data.weight, gender],
  );

  const [ageGroup, setAgeGroup] = useState(
    () => weightRows[0]?.ageGroup ?? "",
  );

  useEffect(() => {
    if (weightRows.length === 0) {
      setAgeGroup("");
      return;
    }
    if (!weightRows.some((row) => row.ageGroup === ageGroup)) {
      setAgeGroup(weightRows[0]!.ageGroup);
    }
  }, [weightRows, ageGroup]);

  const selectedWeights =
    weightRows.find((row) => row.ageGroup === ageGroup)?.categories ?? [];

  const hasData =
    data.meta.ok && (data.age.length > 0 || data.weight.length > 0);

  return (
    <section className="flex flex-col gap-6">
      <header className="flex flex-col gap-3">
        <div>
          <h2 className="font-display text-xl uppercase tracking-tight text-ink sm:text-2xl">
            {title}
            {data.season ? (
              <span className="text-navy">
                {" "}
                · {labels.season} {data.season}
              </span>
            ) : null}
          </h2>
          <p className="mt-1 text-sm text-muted">{support}</p>
          <p className="mt-1 text-xs text-muted">
            {data.meta.ok ? labels.sourceLive : labels.sourceError}
          </p>
        </div>
        {showScoresheetLink ? (
          <ExternalLink
            href={data.links.competitions}
            className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-navy px-4 text-sm font-medium text-white sm:w-auto"
          >
            {labels.openScoresheet}
          </ExternalLink>
        ) : null}
      </header>

      {!hasData ? (
        <p className="rounded-2xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted">
          {labels.empty}
        </p>
      ) : (
        <>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-muted">
              {labels.genderLabel}
            </span>
            <select
              className={selectClassName}
              value={gender}
              onChange={(event) => setGender(event.target.value as Gender)}
            >
              <option value="Masculin">{labels.genderMasculin}</option>
              <option value="Féminin">{labels.genderFeminin}</option>
            </select>
          </label>

          <div className="flex flex-col gap-2">
            <h3 className="text-sm font-medium text-ink">{labels.sectionAge}</h3>
            {ageRows.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted">
                {labels.ageEmpty}
              </p>
            ) : (
              <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
                {ageRows.map((row) => (
                  <li
                    key={`${row.gender}-${row.code}`}
                    className="flex items-baseline justify-between gap-3 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="text-base font-medium text-ink">
                        <span className="font-display text-navy">
                          {row.code}
                        </span>
                        <span className="text-muted"> · </span>
                        {row.label}
                      </p>
                      <p className="mt-0.5 text-xs text-muted">
                        {row.birthYears}
                      </p>
                    </div>
                    <p className="shrink-0 text-sm text-muted">{row.ageRange}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="text-sm font-medium text-ink">
              {labels.sectionWeight}
            </h3>
            {weightRows.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted">
                {labels.weightEmpty}
              </p>
            ) : (
              <>
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-muted">
                    {labels.weightAgeLabel}
                  </span>
                  <select
                    className={selectClassName}
                    value={ageGroup}
                    onChange={(event) => setAgeGroup(event.target.value)}
                  >
                    {weightRows.map((row) => (
                      <option key={row.ageGroup} value={row.ageGroup}>
                        {row.ageGroup}
                      </option>
                    ))}
                  </select>
                </label>

                {selectedWeights.length === 0 ? (
                  <p className="rounded-2xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted">
                    {labels.weightEmpty}
                  </p>
                ) : (
                  <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {selectedWeights.map((kg) => {
                      const chip = formatWeightChip(kg);
                      const isMine =
                        highlightedWeight != null &&
                        normalizeWeightKey(chip) ===
                          normalizeWeightKey(highlightedWeight);
                      return (
                        <li
                          key={kg}
                          className={`inline-flex h-12 items-center justify-center rounded-xl border font-display text-base ${
                            isMine
                              ? "border-navy bg-navy text-white"
                              : "border-border bg-surface text-ink"
                          }`}
                        >
                          {chip}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </>
            )}
          </div>
        </>
      )}
    </section>
  );
}

function formatWeightChip(value: string) {
  if (value.startsWith(">")) return value;
  return `-${value}`;
}

function normalizeWeightKey(value: string | null | undefined) {
  if (!value) return null;
  return value.replace(/\s/g, "").toLowerCase();
}
