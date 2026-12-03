import { getNearbyCompetitionsCatalog } from "@/lib/data/nearby-competitions";
import { prisma } from "@/lib/db";

function isLocalClubHost(name: string) {
  if (!name || name === "Île-de-France") return false;
  if (/\([a-z]{2,3}\)\s*$/i.test(name)) return false;
  if (/championnats?/i.test(name)) return false;
  return true;
}

function buildClubFilters(
  meets: Array<{ location: string; distanceKm: number | null }>,
) {
  const byClub = new Map<
    string,
    { name: string; count: number; distanceKm: number | null }
  >();

  for (const meet of meets) {
    const name = meet.location.trim();
    if (!isLocalClubHost(name)) continue;
    const current = byClub.get(name);
    if (!current) {
      byClub.set(name, {
        name,
        count: 1,
        distanceKm: meet.distanceKm,
      });
      continue;
    }
    current.count += 1;
    if (
      meet.distanceKm != null &&
      (current.distanceKm == null || meet.distanceKm < current.distanceKm)
    ) {
      current.distanceKm = meet.distanceKm;
    }
  }

  return [...byClub.values()].sort((a, b) => {
    const da = a.distanceKm ?? 999;
    const db = b.distanceKm ?? 999;
    if (da !== db) return da - db;
    return a.name.localeCompare(b.name, "fr");
  });
}

export async function getAdherentCompetitions(userId: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [entries, nearbyCatalog] = await Promise.all([
    prisma.competitionEntry.findMany({
      where: { userId },
      include: { competition: true },
      orderBy: { competition: { date: "desc" } },
    }),
    getNearbyCompetitionsCatalog(),
  ]);

  const mapped = entries.map((entry) => ({
    id: entry.id,
    name: entry.competition.name,
    date: entry.competition.date,
    location: entry.competition.location,
    category: entry.category,
    declaredTotal: entry.declaredTotal,
    resultTotal: entry.resultTotal,
    status: entry.status,
  }));

  const clubUpcoming = mapped
    .filter((entry) => entry.date >= today)
    .sort((a, b) => a.date.getTime() - b.date.getTime());
  const clubPast = mapped.filter((entry) => entry.date < today);

  const idfUpcoming = nearbyCatalog.meets.filter(
    (meet) => meet.timing === "upcoming",
  );
  const idfRecent = nearbyCatalog.meets.filter(
    (meet) => meet.timing === "recent",
  );
  const idf = idfUpcoming.length > 0 ? idfUpcoming : idfRecent;
  const clubs = buildClubFilters(idf);

  return {
    clubUpcoming,
    clubPast,
    idf,
    clubs,
    idfShowingRecent: idfUpcoming.length === 0 && idfRecent.length > 0,
    nearbyMeta: {
      source: nearbyCatalog.source,
      fetchedAt: nearbyCatalog.fetchedAt,
      error: nearbyCatalog.error,
      liveUpcomingCount: nearbyCatalog.liveUpcomingCount,
    },
  };
}
