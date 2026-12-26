import {
  buildNearbyClubFilters,
  getNearbyCompetitionsCatalog,
} from "@/lib/data/nearby-competitions";
import { prisma } from "@/lib/db";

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
    entryDeadline: entry.competition.entryDeadline,
    category: entry.category,
    declaredTotal: entry.declaredTotal,
    resultTotal: entry.resultTotal,
    status: entry.status,
    present: entry.present,
    snatch1: entry.snatch1,
    snatch2: entry.snatch2,
    snatch3: entry.snatch3,
    cleanJerk1: entry.cleanJerk1,
    cleanJerk2: entry.cleanJerk2,
    cleanJerk3: entry.cleanJerk3,
    snatch1Ok: entry.snatch1Ok,
    snatch2Ok: entry.snatch2Ok,
    snatch3Ok: entry.snatch3Ok,
    cleanJerk1Ok: entry.cleanJerk1Ok,
    cleanJerk2Ok: entry.cleanJerk2Ok,
    cleanJerk3Ok: entry.cleanJerk3Ok,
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
  const clubs = buildNearbyClubFilters(idf);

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
