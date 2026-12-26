"use client";

import { useMemo, useState, useTransition } from "react";
import { updateAdherentFfhmProfile } from "@/app/actions/ffhm-profile";
import { FfhmCategoriesPanel } from "@/components/dashboard/FfhmCategoriesPanel";
import { dashboardCopy } from "@/components/dashboard/copy";
import type {
  getFfhmCategoriesReference,
  getFfhmMinimaReference,
} from "@/lib/data/ffhm-reference";
import {
  formatWeightLabel,
  matchAgeCategory,
  matchWeightCategory,
  resolveWeightRow,
  type FfhmGender,
} from "@/lib/ffhm/match-category";
import {
  findMinimaForCategory,
  minimaTotalForLevel,
} from "@/lib/ffhm/match-minima";
import {
  formatMinimaWeightLabel,
  type FfhmMinimaLevel,
} from "@/lib/ffhm/parse-minima";

type Categories = Awaited<ReturnType<typeof getFfhmCategoriesReference>>;
type Minima = Awaited<ReturnType<typeof getFfhmMinimaReference>>;

const YEAR_MIN = 1940;
const YEAR_MAX = new Date().getFullYear() - 5;
const WEIGHT_MIN = 30;
const WEIGHT_MAX = 160;

const LEVEL_LABELS: Record<FfhmMinimaLevel, string> = {
  DEB: "Débutant",
  DPT: "Département",
  PRO: "Promotion",
  LIG: "Ligue",
  HON: "Honneur",
  NAT: "National",
  EUR: "Europe",
  MON: "Monde",
};

function normalizeWeightCategory(value: string | null | undefined) {
  if (!value) return null;
  const cleaned = value
    .replace(/^-/, "")
    .replace(/\s*kg$/i, "")
    .trim();
  return cleaned.length > 0 ? cleaned : null;
}

export function AdherentFfhm({
  categories,
  minima,
  athleteTotalKg = null,
  initialGender = "Féminin",
  initialBirthYear = null,
  initialBodyWeightKg = null,
  initialWeightCategory = null,
}: {
  categories: Categories;
  minima: Minima;
  athleteTotalKg?: number | null;
  initialGender?: FfhmGender;
  initialBirthYear?: number | null;
  initialBodyWeightKg?: number | null;
  initialWeightCategory?: string | null;
}) {
  const copy = dashboardCopy.ffhmJourney;
  const [pending, startTransition] = useTransition();
  const [editing, setEditing] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [gender, setGender] = useState<FfhmGender>(initialGender);
  const [birthYear, setBirthYear] = useState<number | null>(initialBirthYear);
  const [bodyWeightKg, setBodyWeightKg] = useState<number | null>(
    initialBodyWeightKg,
  );
  const [savedWeightCategory, setSavedWeightCategory] = useState<string | null>(
    () => normalizeWeightCategory(initialWeightCategory),
  );
  const [level, setLevel] = useState<FfhmMinimaLevel>(() =>
    minima.levels.includes("NAT") ? "NAT" : (minima.levels[0] ?? "NAT"),
  );
  const [showReference, setShowReference] = useState(false);
  const [profileSnapshot, setProfileSnapshot] = useState({
    gender: initialGender,
    birthYear: initialBirthYear,
    bodyWeightKg: initialBodyWeightKg,
    weightCategory: initialWeightCategory,
  });
  if (
    initialGender !== profileSnapshot.gender ||
    initialBirthYear !== profileSnapshot.birthYear ||
    initialBodyWeightKg !== profileSnapshot.bodyWeightKg ||
    initialWeightCategory !== profileSnapshot.weightCategory
  ) {
    setProfileSnapshot({
      gender: initialGender,
      birthYear: initialBirthYear,
      bodyWeightKg: initialBodyWeightKg,
      weightCategory: initialWeightCategory,
    });
    setGender(initialGender);
    setBirthYear(initialBirthYear);
    setBodyWeightKg(initialBodyWeightKg);
    setSavedWeightCategory(normalizeWeightCategory(initialWeightCategory));
  }

  const age = useMemo(() => {
    if (birthYear == null) return null;
    return matchAgeCategory(categories.age, gender, birthYear);
  }, [categories.age, gender, birthYear]);

  const computedWeight = useMemo(() => {
    if (bodyWeightKg == null) return null;
    const row = resolveWeightRow(
      categories.weight,
      gender,
      age?.code ?? null,
    );
    if (!row) return null;
    const matched = matchWeightCategory(row.categories, bodyWeightKg);
    if (!matched) return null;
    return matched;
  }, [categories.weight, gender, age?.code, bodyWeightKg]);

  const liveAgeCode = age?.code ?? null;
  const liveWeightRaw =
    computedWeight?.raw ?? savedWeightCategory ?? null;
  const liveWeightLabel = liveWeightRaw
    ? formatWeightLabel(liveWeightRaw)
    : null;

  const displayAge = liveAgeCode ?? "-";
  const displayWeight = liveWeightLabel ?? "-";

  const minimaRow = useMemo(
    () =>
      findMinimaForCategory(minima.rows, {
        gender,
        ageCode: liveAgeCode,
        weightRaw: liveWeightRaw,
      }),
    [minima.rows, gender, liveAgeCode, liveWeightRaw],
  );

  const availableLevels = useMemo(() => {
    if (!minimaRow) return minima.levels;
    return minima.levels.filter((item) => minimaRow.totals[item] != null);
  }, [minima.levels, minimaRow]);

  const effectiveLevel = availableLevels.includes(level)
    ? level
    : (availableLevels[0] ?? level);

  const totalKg = minimaTotalForLevel(minimaRow, effectiveLevel);
  const gap =
    totalKg != null && athleteTotalKg != null
      ? totalKg - athleteTotalKg
      : null;

  const hasCategoryData =
    categories.meta.ok &&
    (categories.age.length > 0 || categories.weight.length > 0);
  const season = categories.season ?? minima.season;
  const canShowMinima = Boolean(liveAgeCode && liveWeightRaw);

  function saveProfile() {
    if (birthYear == null || bodyWeightKg == null) {
      setSaveMessage(copy.saveNeedValues);
      return;
    }
    const weightCategory =
      computedWeight?.raw ?? savedWeightCategory ?? String(Math.round(bodyWeightKg));

    const formData = new FormData();
    formData.set("birthYear", String(birthYear));
    formData.set("bodyWeightKg", String(bodyWeightKg));
    formData.set("weightCategory", weightCategory);

    startTransition(async () => {
      const result = await updateAdherentFfhmProfile(null, formData);
      setSaveMessage(result.message);
      if (result.ok) {
        setSavedWeightCategory(normalizeWeightCategory(weightCategory));
        setEditing(false);
      }
    });
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 animate-rise">
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-display text-2xl uppercase tracking-tight text-ink">
            {copy.title}
            {season ? <span className="text-navy"> · {season}</span> : null}
          </h1>
          <p className="mt-1 text-sm text-muted">{copy.support}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setSaveMessage(null);
            setEditing((value) => !value);
          }}
          className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl bg-navy px-3 py-2 text-white"
          aria-expanded={editing}
          aria-label={editing ? copy.doneEdit : copy.editCategory}
        >
          <span className="font-display text-sm uppercase tracking-tight">
            {displayAge}
            <span className="mx-1 text-white/50">·</span>
            {displayWeight}
          </span>
          {editing ? (
            <CloseIcon />
          ) : (
            <PencilIcon />
          )}
        </button>
      </header>

      {editing ? (
        <div className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-4">
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                ["Masculin", copy.genderMasculin],
                ["Féminin", copy.genderFeminin],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setGender(id)}
                className={`inline-flex h-12 items-center justify-center rounded-xl text-sm font-medium ${
                  gender === id
                    ? "bg-navy text-white"
                    : "border border-border bg-background text-ink"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-xs font-medium text-muted">{copy.birthYear}</p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label={copy.yearDown}
                onClick={() =>
                  setBirthYear((y) =>
                    clamp((y ?? 2000) - 1, YEAR_MIN, YEAR_MAX),
                  )
                }
                className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-border bg-background text-xl text-ink"
              >
                −
              </button>
              <div className="flex h-12 flex-1 items-center justify-center rounded-xl border border-border bg-background">
                <span className="font-display text-2xl text-ink">
                  {birthYear ?? "-"}
                </span>
              </div>
              <button
                type="button"
                aria-label={copy.yearUp}
                onClick={() =>
                  setBirthYear((y) =>
                    clamp((y ?? 2000) + 1, YEAR_MIN, YEAR_MAX),
                  )
                }
                className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-border bg-background text-xl text-ink"
              >
                +
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-end justify-between gap-3">
              <p className="text-xs font-medium text-muted">{copy.bodyWeight}</p>
              <p className="font-display text-xl text-ink">
                {bodyWeightKg != null ? formatKg(bodyWeightKg) : "-"}
                <span className="ml-1 text-sm text-muted">{copy.kg}</span>
              </p>
            </div>
            <input
              type="range"
              min={WEIGHT_MIN}
              max={WEIGHT_MAX}
              step={0.5}
              value={bodyWeightKg ?? 60}
              onChange={(event) =>
                setBodyWeightKg(Number(event.target.value))
              }
              className="h-11 w-full accent-[var(--navy)]"
              aria-label={copy.bodyWeight}
            />
          </div>

          <button
            type="button"
            disabled={pending}
            onClick={saveProfile}
            className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-navy text-sm font-medium text-white disabled:opacity-60"
          >
            {pending ? copy.saving : copy.save}
          </button>
          {saveMessage ? (
            <p className="text-center text-sm text-muted">{saveMessage}</p>
          ) : null}
        </div>
      ) : null}

      {!hasCategoryData ? (
        <p className="rounded-2xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted">
          {dashboardCopy.ffhmCategories.empty}
        </p>
      ) : (
        <>
          <section className="flex flex-col gap-4">
            <h2 className="font-display text-sm uppercase tracking-[0.14em] text-navy">
              {copy.stepLevel}
            </h2>

            {!canShowMinima ? (
              <p className="rounded-2xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted">
                {copy.needCategory}
              </p>
            ) : !minima.meta.ok || minima.rows.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted">
                {dashboardCopy.ffhmMinima.empty}
              </p>
            ) : (
              <>
                <ul className="grid grid-cols-4 gap-2">
                  {availableLevels.map((item) => {
                    const active = item === effectiveLevel;
                    return (
                      <li key={item}>
                        <button
                          type="button"
                          onClick={() => setLevel(item)}
                          className={`inline-flex h-12 w-full items-center justify-center rounded-xl text-xs font-medium ${
                            active
                              ? "bg-navy text-white"
                              : "border border-border bg-surface text-ink"
                          }`}
                        >
                          {item}
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <p className="text-center text-xs text-muted">
                  {LEVEL_LABELS[effectiveLevel]}
                </p>

                <div className="rounded-2xl border border-border bg-surface px-5 py-5">
                  <p className="text-xs font-medium text-muted">
                    {copy.minimaResult}
                  </p>
                  <p className="mt-2 font-display text-5xl tracking-tight text-ink">
                    {totalKg != null ? totalKg : "-"}
                    {totalKg != null ? (
                      <span className="ml-2 text-lg text-muted">{copy.kg}</span>
                    ) : null}
                  </p>
                  <p className="mt-2 text-sm text-muted">
                    {LEVEL_LABELS[effectiveLevel]} · {displayAge} ·{" "}
                    {minimaRow
                      ? formatMinimaWeightLabel(minimaRow.weightCategory)
                      : displayWeight}
                  </p>
                  {totalKg == null ? (
                    <p className="mt-3 text-sm text-muted">{copy.minimaMissing}</p>
                  ) : gap != null ? (
                    <p className="mt-3 text-sm font-medium text-ink">
                      {gap <= 0
                        ? copy.alreadyThere
                        : copy.gapRemaining(Math.ceil(gap))}
                    </p>
                  ) : (
                    <p className="mt-3 text-sm text-muted">{copy.noTotal}</p>
                  )}
                </div>
              </>
            )}
          </section>

          <button
            type="button"
            onClick={() => setShowReference((value) => !value)}
            className="inline-flex h-11 w-full items-center justify-center text-sm font-medium text-muted underline-offset-2 hover:text-navy hover:underline"
          >
            {showReference ? copy.hideReference : copy.showReference}
          </button>

          {showReference ? (
            <FfhmCategoriesPanel
              data={categories}
              title={dashboardCopy.ffhmCategories.title}
              support={dashboardCopy.ffhmCategories.support}
              showScoresheetLink={false}
              highlightedWeight={liveWeightLabel}
            />
          ) : null}
        </>
      )}
    </div>
  );
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function formatKg(value: number) {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

function PencilIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-4 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden
    >
      <path d="M4 20h4.5L19 9.5 14.5 5 4 15.5V20Z" />
      <path d="M12.5 7.5 16.5 11.5" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-4 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden
    >
      <path d="M6 6 18 18M18 6 6 18" />
    </svg>
  );
}
