import type { FfhmGender } from "@/lib/ffhm/match-category";
import type {
  FfhmMinimaLevel,
  FfhmMinimaRow,
} from "@/lib/ffhm/parse-minima";

function isMastersAgeCode(ageCode: string) {
  return /^(M|W)\d+/i.test(ageCode);
}

function normalizeWeight(value: string) {
  return value
    .replace(/^-/, "")
    .replace(/\s*kg$/i, "")
    .trim();
}

function weightSortValue(raw: string): number {
  const value = normalizeWeight(raw);
  if (value.startsWith(">")) {
    const n = Number(value.slice(1).replace(",", "."));
    return Number.isFinite(n) ? n + 0.5 : Number.POSITIVE_INFINITY;
  }
  const n = Number(value.replace(",", "."));
  return Number.isFinite(n) ? n : Number.POSITIVE_INFINITY;
}

/** Catégorie « au-dessus » (plafond) : 59 → 61, pas 57. */
function pickNearestWeightRow(
  rows: FfhmMinimaRow[],
  weightRaw: string,
): FfhmMinimaRow | null {
  if (rows.length === 0) return null;
  const target = weightSortValue(weightRaw);
  const sorted = [...rows].sort(
    (a, b) =>
      weightSortValue(a.weightCategory) - weightSortValue(b.weightCategory),
  );

  const ceiling = sorted.find(
    (row) => weightSortValue(row.weightCategory) >= target,
  );
  if (ceiling) return ceiling;

  return sorted[sorted.length - 1] ?? null;
}

/** Trouve la ligne de minima calée sur la catégorie déjà trouvée. */
export function findMinimaForCategory(
  rows: FfhmMinimaRow[],
  input: {
    gender: FfhmGender;
    ageCode: string | null;
    weightRaw: string | null;
  },
): FfhmMinimaRow | null {
  if (!input.ageCode || !input.weightRaw) return null;

  const masters = isMastersAgeCode(input.ageCode);
  const weight = normalizeWeight(input.weightRaw);
  const ageCode = input.ageCode.toUpperCase();

  const pool = rows.filter(
    (row) => row.gender === input.gender && row.masters === masters,
  );
  if (pool.length === 0) return null;

  const sameAge = pool.filter(
    (row) => row.ageGroup.toUpperCase() === ageCode,
  );
  const agePool = sameAge.length > 0 ? sameAge : pool;

  const exact = agePool.find(
    (row) => normalizeWeight(row.weightCategory) === weight,
  );
  if (exact) return exact;

  // Grilles FFHM 2026/2027 : -59 n'existe plus (ex. F SENIOR = 57 / 61).
  return pickNearestWeightRow(agePool, weight);
}

export function minimaTotalForLevel(
  row: FfhmMinimaRow | null,
  level: FfhmMinimaLevel,
): number | null {
  if (!row) return null;
  return row.totals[level] ?? null;
}
