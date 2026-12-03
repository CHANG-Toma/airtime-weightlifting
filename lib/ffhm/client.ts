import {
  FFHM_REVALIDATE_SECONDS,
  FFHM_URLS,
} from "@/lib/ffhm/constants";
import {
  buildCategoriesSnapshot,
  type FfhmCategoriesSnapshot,
} from "@/lib/ffhm/parse-categories";
import {
  filterUpcomingCompetitions,
  parseFfhmCompetitions,
  type FfhmCompetition,
} from "@/lib/ffhm/parse-competitions";

export type FfhmFetchMeta = {
  ok: boolean;
  source: "live" | "fallback";
  fetchedAt: string;
  error?: string;
};

async function fetchFfhmHtml(url: string): Promise<string> {
  const response = await fetch(url, {
    headers: {
      Accept: "text/html,application/xhtml+xml",
      "User-Agent":
        "AirTimeWeightliftingClubBot/0.1 (+https://airtime-training.fr; club calendar sync)",
    },
    next: { revalidate: FFHM_REVALIDATE_SECONDS },
  });
  if (!response.ok) {
    throw new Error(`FFHM HTTP ${response.status}`);
  }
  return response.text();
}

export async function fetchFfhmIdfCompetitions(): Promise<{
  upcoming: FfhmCompetition[];
  allIdf: FfhmCompetition[];
  meta: FfhmFetchMeta;
}> {
  const fetchedAt = new Date().toISOString();
  try {
    const html = await fetchFfhmHtml(FFHM_URLS.competitions);
    const allIdf = parseFfhmCompetitions(html);
    return {
      allIdf,
      upcoming: filterUpcomingCompetitions(allIdf),
      meta: { ok: true, source: "live", fetchedAt },
    };
  } catch (error) {
    return {
      allIdf: [],
      upcoming: [],
      meta: {
        ok: false,
        source: "fallback",
        fetchedAt,
        error: error instanceof Error ? error.message : "Erreur FFHM",
      },
    };
  }
}

export async function fetchFfhmCategories(): Promise<{
  categories: FfhmCategoriesSnapshot;
  meta: FfhmFetchMeta;
}> {
  const fetchedAt = new Date().toISOString();
  try {
    const [ageHtml, weightHtml] = await Promise.all([
      fetchFfhmHtml(FFHM_URLS.ageCategories),
      fetchFfhmHtml(FFHM_URLS.weightCategories),
    ]);
    return {
      categories: buildCategoriesSnapshot(ageHtml, weightHtml),
      meta: { ok: true, source: "live", fetchedAt },
    };
  } catch (error) {
    return {
      categories: { season: null, age: [], weight: [] },
      meta: {
        ok: false,
        source: "fallback",
        fetchedAt,
        error: error instanceof Error ? error.message : "Erreur FFHM",
      },
    };
  }
}
