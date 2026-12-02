import { prisma } from "@/lib/db";

export async function getAdherentPalmares(userId: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const entries = await prisma.competitionEntry.findMany({
    where: { userId },
    include: { competition: true },
    orderBy: { competition: { date: "desc" } },
  });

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

  return {
    upcoming: mapped
      .filter((entry) => entry.date >= today)
      .sort((a, b) => a.date.getTime() - b.date.getTime()),
    past: mapped.filter((entry) => entry.date < today),
  };
}
