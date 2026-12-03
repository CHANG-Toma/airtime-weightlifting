import type {
  FfhmAgeCategory,
  FfhmWeightCategoryRow,
} from "@/lib/ffhm/parse-categories";

export type FfhmGender = "Masculin" | "Féminin";

export type MatchedAgeCategory = FfhmAgeCategory & {
  yearFrom: number;
  yearTo: number;
};

export type MatchedWeightCategory = {
  ageGroup: string;
  raw: string;
  label: string;
  all: string[];
};

/** Extrait la plage d'années depuis "né entre -2017- et -2020-". */
export function parseBirthYearRange(
  birthYears: string,
): { yearFrom: number; yearTo: number } | null {
  const years = [...birthYears.matchAll(/\d{4}/g)].map((m) => Number(m[0]));
  if (years.length < 2) return null;
  const a = years[0]!;
  const b = years[1]!;
  return { yearFrom: Math.min(a, b), yearTo: Math.max(a, b) };
}

export function matchAgeCategory(
  rows: FfhmAgeCategory[],
  gender: FfhmGender,
  birthYear: number,
): MatchedAgeCategory | null {
  for (const row of rows) {
    if (row.gender !== gender) continue;
    const range = parseBirthYearRange(row.birthYears);
    if (!range) continue;
    if (birthYear >= range.yearFrom && birthYear <= range.yearTo) {
      return { ...row, ...range };
    }
  }
  return null;
}

function parseWeightLimit(raw: string): { kind: "max" | "open"; kg: number } | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith(">")) {
    const kg = Number(trimmed.slice(1).replace(",", "."));
    return Number.isFinite(kg) ? { kind: "open", kg } : null;
  }
  const kg = Number(trimmed.replace(",", "."));
  return Number.isFinite(kg) ? { kind: "max", kg } : null;
}

export function formatWeightLabel(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith(">")) return trimmed;
  return `-${trimmed}`;
}

/** Catégorie de poids IWF : premier plafond >= poids, sinon +kg. */
export function matchWeightCategory(
  categories: string[],
  bodyWeightKg: number,
): { raw: string; label: string } | null {
  if (!Number.isFinite(bodyWeightKg) || categories.length === 0) return null;

  const parsed = categories
    .map((raw) => ({ raw, limit: parseWeightLimit(raw) }))
    .filter(
      (entry): entry is { raw: string; limit: { kind: "max" | "open"; kg: number } } =>
        entry.limit != null,
    );

  for (const entry of parsed) {
    if (entry.limit.kind === "max" && bodyWeightKg <= entry.limit.kg) {
      return { raw: entry.raw, label: formatWeightLabel(entry.raw) };
    }
  }

  const open = parsed.find((entry) => entry.limit.kind === "open");
  if (open) return { raw: open.raw, label: formatWeightLabel(open.raw) };

  const last = parsed[parsed.length - 1];
  return last
    ? { raw: last.raw, label: formatWeightLabel(last.raw) }
    : null;
}

/**
 * Mappe le code d'âge (U15, M40…) vers la ligne de poids Scoresheet
 * (souvent U13…U20 / SENIOR seulement).
 */
export function resolveWeightRow(
  rows: FfhmWeightCategoryRow[],
  gender: FfhmGender,
  ageCode: string | null,
): FfhmWeightCategoryRow | null {
  const gendered = rows.filter((row) => row.gender === gender);
  if (gendered.length === 0) return null;
  if (!ageCode) return gendered[0] ?? null;

  const exact = gendered.find((row) => row.ageGroup === ageCode);
  if (exact) return exact;

  if (/^(M|W)\d+/i.test(ageCode) || ageCode.toUpperCase() === "SENIOR") {
    return (
      gendered.find((row) => row.ageGroup.toUpperCase() === "SENIOR") ??
      gendered[gendered.length - 1] ??
      null
    );
  }

  if (ageCode.toUpperCase() === "U10") {
    return (
      gendered.find((row) => row.ageGroup === "U13") ?? gendered[0] ?? null
    );
  }

  return gendered[gendered.length - 1] ?? null;
}

export function matchAthleteCategories(input: {
  ageRows: FfhmAgeCategory[];
  weightRows: FfhmWeightCategoryRow[];
  gender: FfhmGender;
  birthYear: number;
  bodyWeightKg: number;
}): {
  age: MatchedAgeCategory | null;
  weight: MatchedWeightCategory | null;
} {
  const age = matchAgeCategory(input.ageRows, input.gender, input.birthYear);
  const weightRow = resolveWeightRow(
    input.weightRows,
    input.gender,
    age?.code ?? null,
  );
  if (!weightRow) return { age, weight: null };

  const matched = matchWeightCategory(weightRow.categories, input.bodyWeightKg);
  if (!matched) return { age, weight: null };

  return {
    age,
    weight: {
      ageGroup: weightRow.ageGroup,
      raw: matched.raw,
      label: matched.label,
      all: weightRow.categories.map(formatWeightLabel),
    },
  };
}
