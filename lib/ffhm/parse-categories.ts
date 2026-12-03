import { decodeHtml } from "@/lib/ffhm/html";

export type FfhmAgeCategory = {
  gender: "Masculin" | "Féminin";
  code: string;
  label: string;
  ageRange: string;
  birthYears: string;
};

export type FfhmWeightCategoryRow = {
  gender: "Masculin" | "Féminin";
  ageGroup: string;
  categories: string[];
};

export type FfhmCategoriesSnapshot = {
  season: string | null;
  age: FfhmAgeCategory[];
  weight: FfhmWeightCategoryRow[];
};

function normalizeGender(raw: string): "Masculin" | "Féminin" | null {
  const value = decodeHtml(raw).toLowerCase();
  if (value.includes("masculin")) return "Masculin";
  if (value.includes("féminin") || value.includes("feminin")) return "Féminin";
  return null;
}

function splitGenderSections(html: string): Array<{
  gender: "Masculin" | "Féminin";
  body: string;
}> {
  const parts = html.split(/<strong>([^<]+)<\/strong>/i);
  const sections: Array<{ gender: "Masculin" | "Féminin"; body: string }> = [];
  for (let i = 1; i < parts.length; i += 2) {
    const gender = normalizeGender(parts[i] ?? "");
    if (!gender) continue;
    sections.push({ gender, body: parts[i + 1] ?? "" });
  }
  return sections;
}

export function parseSeasonLabel(html: string): string | null {
  const match = html.match(/Saison\s+([^<]+)/i);
  return match?.[1] ? decodeHtml(match[1]) : null;
}

export function parseAgeCategories(html: string): FfhmAgeCategory[] {
  const rows: FfhmAgeCategory[] = [];
  for (const section of splitGenderSections(html)) {
    for (const rowMatch of section.body.matchAll(
      /<tr class="row\d">([\s\S]*?)<\/tr>/g,
    )) {
      const row = rowMatch[1] ?? "";
      const codeMatch = row.match(/<font[^>]*>\s*([^<]+)\s*<\/font>/i);
      const code = decodeHtml(codeMatch?.[1] ?? "");
      const cells = [...row.matchAll(/<td>\s*([\s\S]*?)\s*(?:<\/td>|<td>)/gi)]
        .map((cell) => decodeHtml((cell[1] ?? "").replace(/<[^>]+>/g, "")))
        .filter(Boolean);
      if (!code) continue;
      rows.push({
        gender: section.gender,
        code,
        label: cells[0] ?? "",
        ageRange: cells[1] ?? "",
        birthYears: cells[2] ?? "",
      });
    }
  }
  return rows;
}

export function parseWeightCategories(html: string): FfhmWeightCategoryRow[] {
  const rows: FfhmWeightCategoryRow[] = [];
  for (const section of splitGenderSections(html)) {
    for (const rowMatch of section.body.matchAll(
      /<tr class="row\d">([\s\S]*?)(?:<\/tr>|<tr\b)/g,
    )) {
      const row = rowMatch[1] ?? "";
      const ageGroup = decodeHtml(
        (
          row.match(/<font[^>]*>\s*([^<]+)/i)?.[1] ??
          row.match(/<th[^>]*>\s*([^<]+)/i)?.[1] ??
          ""
        ).trim(),
      );
      if (!ageGroup) continue;
      const categories = [...row.matchAll(/<td>\s*([^<]*?)\s*<\/td>/gi)]
        .map((cell) => decodeHtml(cell[1] ?? ""))
        .filter((value) => value.length > 0 && value !== "&nbsp");
      rows.push({
        gender: section.gender,
        ageGroup,
        categories,
      });
    }
  }
  return rows;
}

export function buildCategoriesSnapshot(
  ageHtml: string,
  weightHtml: string,
): FfhmCategoriesSnapshot {
  return {
    season: parseSeasonLabel(ageHtml) ?? parseSeasonLabel(weightHtml),
    age: parseAgeCategories(ageHtml),
    weight: parseWeightCategories(weightHtml),
  };
}
