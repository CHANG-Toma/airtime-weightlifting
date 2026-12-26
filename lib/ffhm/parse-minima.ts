import { decodeHtml } from "@/lib/ffhm/html";
import type { FfhmGender } from "@/lib/ffhm/match-category";

export type FfhmMinimaLevel =
  | "DEB"
  | "DPT"
  | "PRO"
  | "LIG"
  | "HON"
  | "NAT"
  | "EUR"
  | "MON";

export type FfhmMinimaRow = {
  gender: FfhmGender;
  masters: boolean;
  ageGroup: string;
  weightCategory: string;
  totals: Partial<Record<FfhmMinimaLevel, number>>;
};

export type FfhmMinimaSnapshot = {
  season: string | null;
  rows: FfhmMinimaRow[];
  ageGroups: string[];
  levels: FfhmMinimaLevel[];
};

const LEVEL_ORDER: FfhmMinimaLevel[] = [
  "DEB",
  "DPT",
  "PRO",
  "LIG",
  "HON",
  "NAT",
  "EUR",
  "MON",
];

function extractSeason(html: string): string | null {
  const match = html.match(/Saison\s+([^<]+)/i);
  return match?.[1] ? decodeHtml(match[1]) : null;
}

function extractCellNumber(cellHtml: string): number | null {
  const fromP = cellHtml.match(/<p[^>]*>\s*([\d.,]+)\s*<\/p>/i);
  if (fromP?.[1]) {
    const value = Number(fromP[1].replace(",", "."));
    return Number.isFinite(value) ? value : null;
  }
  const plain = decodeHtml(cellHtml.replace(/<[^>]+>/g, " ")).trim();
  if (!/^\d+([.,]\d+)?$/.test(plain)) return null;
  const value = Number(plain.replace(",", "."));
  return Number.isFinite(value) ? value : null;
}

/** Parse une page Minima Scoresheet (ex. masculin ou féminin). */
export function parseFfhmMinimaPage(
  html: string,
  gender: FfhmGender,
  masters: boolean,
): FfhmMinimaRow[] {
  const rows: FfhmMinimaRow[] = [];
  const tables = [
    ...html.matchAll(
      /<table class="table table-condensed table-sm table-bordered table-hover minimumweightcategory-datatable">([\s\S]*?)<\/table>/gi,
    ),
  ];

  for (const tableMatch of tables) {
    const table = tableMatch[1] ?? "";
    const headerCells = [
      ...table.matchAll(/<th[^>]*>\s*([\s\S]*?)\s*<\/th>/gi),
    ].map((cell) => decodeHtml((cell[1] ?? "").replace(/<[^>]+>/g, "")).trim());

    if (headerCells.length < 2) continue;
    const ageGroup = headerCells[0] ?? "";
    if (!ageGroup || /minima/i.test(ageGroup)) continue;

    const levels = headerCells
      .slice(1)
      .map((label) => label.toUpperCase())
      .filter((label): label is FfhmMinimaLevel =>
        LEVEL_ORDER.includes(label as FfhmMinimaLevel),
      );
    if (levels.length === 0) continue;

    for (const rowMatch of table.matchAll(
      /<tr class="row\d">([\s\S]*?)<\/tr>/gi,
    )) {
      const rowHtml = rowMatch[1] ?? "";
      const cells = [...rowHtml.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map(
        (cell) => cell[1] ?? "",
      );
      if (cells.length === 0) continue;

      const weightCategory = decodeHtml(
        (cells[0] ?? "").replace(/<[^>]+>/g, " "),
      ).trim();
      if (!weightCategory) continue;

      const totals: Partial<Record<FfhmMinimaLevel, number>> = {};
      levels.forEach((level, index) => {
        const value = extractCellNumber(cells[index + 1] ?? "");
        if (value != null) totals[level] = value;
      });

      rows.push({
        gender,
        masters,
        ageGroup,
        weightCategory,
        totals,
      });
    }
  }

  return rows;
}

export function buildMinimaSnapshot(
  pages: Array<{ html: string; gender: FfhmGender; masters: boolean }>,
): FfhmMinimaSnapshot {
  const rows = pages.flatMap((page) =>
    parseFfhmMinimaPage(page.html, page.gender, page.masters),
  );
  const ageGroups = [...new Set(rows.map((row) => row.ageGroup))];
  const levels = LEVEL_ORDER.filter((level) =>
    rows.some((row) => row.totals[level] != null),
  );

  return {
    season: pages.map((page) => extractSeason(page.html)).find(Boolean) ?? null,
    rows,
    ageGroups,
    levels,
  };
}

export function formatMinimaWeightLabel(weightCategory: string) {
  if (weightCategory.startsWith(">") || weightCategory.startsWith("-")) {
    return weightCategory;
  }
  return `-${weightCategory}`;
}
