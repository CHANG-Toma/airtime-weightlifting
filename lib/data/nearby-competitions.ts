/**
 * Compétitions autour de Bois-d'Arcy (ligue Île-de-France).
 * Source principale : Scoresheet FFHM. Fallback local si le scrape échoue.
 */

import { fetchFfhmIdfCompetitions } from "@/lib/ffhm/client";
import {
  filterRecentCompetitions,
  type FfhmCompetition,
} from "@/lib/ffhm/parse-competitions";

export type NearbyCompetition = {
  externalKey: string;
  name: string;
  date: string; // YYYY-MM-DD
  location: string;
  distanceKm: number | null;
  source: "FFHM-scoresheet" | "FFHM-catalogue";
  url?: string;
  status?: string;
  kind?: string;
  timing: "upcoming" | "recent";
};

function isoDaysFromNow(days: number) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

/** Catalogue local de secours (démo / hors-ligne). */
export function getNearbyCompetitionsFallback(): NearbyCompetition[] {
  const catalog: NearbyCompetition[] = [
    {
      externalKey: "nearby-yvelines-open",
      name: "Open Yvelines",
      date: isoDaysFromNow(21),
      location: "Versailles (78)",
      distanceKm: 12,
      source: "FFHM-catalogue",
      timing: "upcoming",
    },
    {
      externalKey: "nearby-bois-darcy-club",
      name: "Challenge AirTime",
      date: isoDaysFromNow(35),
      location: "Bois-d'Arcy (78)",
      distanceKm: 0,
      source: "FFHM-catalogue",
      timing: "upcoming",
    },
    {
      externalKey: "nearby-idf-criterium",
      name: "Critérium Île-de-France",
      date: isoDaysFromNow(48),
      location: "Saint-Denis (93)",
      distanceKm: 35,
      source: "FFHM-catalogue",
      timing: "upcoming",
    },
    {
      externalKey: "nearby-hauts-seine",
      name: "Championnat des Hauts-de-Seine",
      date: isoDaysFromNow(60),
      location: "Nanterre (92)",
      distanceKm: 22,
      source: "FFHM-catalogue",
      timing: "upcoming",
    },
    {
      externalKey: "nearby-essonne",
      name: "Open Essonne",
      date: isoDaysFromNow(75),
      location: "Évry (91)",
      distanceKm: 40,
      source: "FFHM-catalogue",
      timing: "upcoming",
    },
  ];
  return catalog.sort((a, b) => a.date.localeCompare(b.date));
}

function toNearby(
  meet: FfhmCompetition,
  timing: "upcoming" | "recent",
): NearbyCompetition {
  return {
    externalKey: meet.externalKey,
    name: meet.name,
    date: meet.date,
    location: meet.location,
    distanceKm: meet.distanceKm,
    source: "FFHM-scoresheet",
    url: meet.url,
    status: meet.status,
    kind: meet.kind,
    timing,
  };
}

export type NearbyCompetitionsResult = {
  meets: NearbyCompetition[];
  source: "live" | "fallback";
  fetchedAt: string;
  error?: string;
  liveUpcomingCount: number;
};

/** Charge les compétitions IDF depuis Scoresheet FFHM (à venir + récentes). */
export async function getNearbyCompetitionsCatalog(): Promise<NearbyCompetitionsResult> {
  const { upcoming, allIdf, meta } = await fetchFfhmIdfCompetitions();

  if (meta.ok) {
    const recent =
      upcoming.length === 0 ? filterRecentCompetitions(allIdf) : [];
    return {
      meets: [
        ...upcoming.map((meet) => toNearby(meet, "upcoming")),
        ...recent.map((meet) => toNearby(meet, "recent")),
      ],
      source: "live",
      fetchedAt: meta.fetchedAt,
      liveUpcomingCount: upcoming.length,
    };
  }

  return {
    meets: getNearbyCompetitionsFallback(),
    source: "fallback",
    fetchedAt: meta.fetchedAt,
    error: meta.error,
    liveUpcomingCount: 0,
  };
}

/** @deprecated Prefer getNearbyCompetitionsCatalog (async). */
export function getNearbyCompetitionsCatalogSync(): NearbyCompetition[] {
  return getNearbyCompetitionsFallback();
}
