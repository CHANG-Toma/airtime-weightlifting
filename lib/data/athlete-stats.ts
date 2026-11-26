import { Role } from "@prisma/client";
import { analyzeCompetence } from "@/lib/analysis/competence";
import { recommendLoads } from "@/lib/analysis/prediction";
import { prisma } from "@/lib/db";

export async function getAthleteStats(athleteId: string) {
  const athlete = await prisma.user.findFirst({
    where: { id: athleteId, role: Role.ADHERENT },
    include: {
      profile: true,
      personalRecords: {
        orderBy: [{ exercise: "asc" }, { weightKg: "desc" }],
      },
      trainingSessions: {
        include: { sets: true },
        orderBy: { date: "desc" },
        take: 8,
      },
      competitionEntries: {
        include: {
          competition: true,
        },
        orderBy: { competition: { date: "desc" } },
      },
    },
  });

  if (!athlete) return null;

  const since30 = new Date();
  since30.setDate(since30.getDate() - 30);

  const sessionsLast30Days = await prisma.trainingSession.count({
    where: {
      userId: athleteId,
      date: { gte: since30 },
    },
  });

  const competence = analyzeCompetence({
    records: athlete.personalRecords,
    sessionsLast30Days,
  });

  const birthDate = athlete.profile?.birthDate ?? null;
  const age =
    birthDate == null
      ? null
      : Math.floor(
          (Date.now() - birthDate.getTime()) / (365.25 * 24 * 60 * 60 * 1000),
        );

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcomingEntries = athlete.competitionEntries.filter(
    (entry) => entry.competition.date >= today,
  );
  const pastEntries = athlete.competitionEntries.filter(
    (entry) => entry.competition.date < today,
  );

  const reservations = await prisma.reservation.findMany({
    where: { userId: athleteId },
    include: { slot: true },
    orderBy: { slot: { startsAt: "desc" } },
    take: 20,
  });

  return {
    athlete: {
      id: athlete.id,
      name: athlete.name,
      email: athlete.email,
      age,
      weightCategory: athlete.profile?.weightCategory ?? null,
      bodyWeightKg: athlete.profile?.bodyWeightKg ?? null,
      ffhmLicence: athlete.profile?.ffhmLicence ?? null,
      guardianContact: athlete.profile?.guardianContact ?? null,
    },
    competence,
    loadSuggestions: {
      snatch: recommendLoads(competence.lifts.snatch),
      cleanAndJerk: recommendLoads(competence.lifts.cleanAndJerk),
      frontSquat: recommendLoads(competence.lifts.frontSquat),
      backSquat: recommendLoads(competence.lifts.backSquat),
    },
    records: athlete.personalRecords,
    sessions: athlete.trainingSessions,
    sessionsLast30Days,
    reservations: reservations.map((reservation) => ({
      id: reservation.id,
      title: reservation.slot.title,
      startsAt: reservation.slot.startsAt,
      endsAt: reservation.slot.endsAt,
      coachName: reservation.slot.coachName,
      isPast: reservation.slot.startsAt < new Date(),
    })),
    competitions: {
      upcoming: upcomingEntries,
      past: pastEntries,
    },
  };
}
