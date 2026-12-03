"use client";

import { useEffect, useMemo, useState } from "react";
import { dashboardCopy } from "@/components/dashboard/copy";
import { ExternalLink } from "@/components/ui/ExternalLink";
import type { getFfhmCategoriesReference } from "@/lib/data/ffhm-reference";

type Data = Awaited<ReturnType<typeof getFfhmCategoriesReference>>;
type Gender = "Masculin" | "Féminin";
type Tab = "age" | "weight";

type FfhmCategoriesPanelProps = {
  data: Data;
  title?: string;
  support?: string;
  showScoresheetLink?: boolean;
  highlightedWeight?: string | null;
};

const labels = dashboardCopy.ffhmCategories;

export function FfhmCategoriesPanel({
  data,
  title = labels.title,
  support = labels.support,
  showScoresheetLink = true,
  highlightedWeight = null,
}: FfhmCategoriesPanelProps) {
  const [tab, setTab] = useState<Tab>("age");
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
    <section className="flex flex-col gap-4">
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
          <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-border bg-surface p-1.5">
            {(
              [
                ["age", labels.tabAge],
                ["weight", labels.tabWeight],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`inline-flex h-12 items-center justify-center rounded-xl text-sm font-medium ${
                  tab === id ? "bg-navy text-white" : "text-ink"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-border bg-surface p-1.5">
            {(
              [
                ["Masculin", labels.genderMasculin],
                ["Féminin", labels.genderFeminin],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setGender(id)}
                className={`inline-flex h-11 items-center justify-center rounded-xl text-sm font-medium ${
                  gender === id ? "bg-navy-soft text-white" : "text-ink"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === "age" ? (
            <AgeList rows={ageRows} />
          ) : (
            <WeightPanel
              ageGroups={weightRows.map((row) => row.ageGroup)}
              selectedAgeGroup={ageGroup}
              onSelectAgeGroup={setAgeGroup}
              weights={selectedWeights}
              highlightedWeight={highlightedWeight}
            />
          )}
        </>
      )}
    </section>
  );
}

function AgeList({ rows }: { rows: Data["age"] }) {
  if (rows.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted">
        {labels.ageEmpty}
      </p>
    );
  }

  return (
    <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
      {rows.map((row) => (
        <li key={`${row.gender}-${row.code}`} className="flex gap-3 px-4 py-3">
          <span className="inline-flex h-11 min-w-14 shrink-0 items-center justify-center rounded-xl bg-navy px-2 font-display text-sm uppercase tracking-wide text-white">
            {row.code}
          </span>
          <div className="min-w-0">
            <p className="text-base font-medium text-ink">{row.label}</p>
            <p className="mt-0.5 text-sm text-muted">{row.ageRange}</p>
            <p className="mt-0.5 text-xs text-muted">{row.birthYears}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

function WeightPanel({
  ageGroups,
  selectedAgeGroup,
  onSelectAgeGroup,
  weights,
  highlightedWeight,
}: {
  ageGroups: string[];
  selectedAgeGroup: string;
  onSelectAgeGroup: (value: string) => void;
  weights: string[];
  highlightedWeight: string | null;
}) {
  if (ageGroups.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted">
        {labels.weightEmpty}
      </p>
    );
  }

  const highlightKey = normalizeWeightKey(highlightedWeight);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="mb-2 text-xs font-medium text-muted">
          {labels.weightAgeLabel}
        </p>
        <div className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {ageGroups.map((group) => {
            const active = group === selectedAgeGroup;
            return (
              <button
                key={group}
                type="button"
                onClick={() => onSelectAgeGroup(group)}
                className={`inline-flex h-11 shrink-0 items-center rounded-xl px-3 text-base font-medium ${
                  active
                    ? "bg-navy text-white"
                    : "border border-border bg-surface text-ink"
                }`}
              >
                {group}
              </button>
            );
          })}
        </div>
      </div>

      {weights.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted">
          {labels.weightEmpty}
        </p>
      ) : (
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {weights.map((kg) => {
            const chip = formatWeightChip(kg);
            const isMine = highlightKey != null && normalizeWeightKey(chip) === highlightKey;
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
    </div>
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
