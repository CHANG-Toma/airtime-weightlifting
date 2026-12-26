import { Exercise, Role } from "@prisma/client";
import { analyzeCompetence } from "@/lib/analysis/competence";
import { recommendLoads } from "@/lib/analysis/prediction";
import { trackedExercises } from "@/lib/data/dashboard";
import { prisma } from "@/lib/db";
import { prescribeBlocks } from "@/lib/training/prescribe";

function bestForExercise(
  records: { exercise: Exercise; weightKg: number }[],
  exercise: Exercise,
) {
  const matches = records.filter((record) => record.exercise === exercise);
  if (matches.length === 0) return null;
  return Math.max(...matches.map((record) => record.weightKg));
}

export async function getAthleteStats(athleteId: string) {
  const athlete = await prisma.user.findFirst({
    where: { id: athleteId, role: Role.ADHERENT },
    include: {
      profile: true,
      personalRecords: {
        orderBy: [{ exercise: "asc" }, { weightKg: "desc" }],
      },
      trainingSessions: {
        include: {
          sets: true,
          slot: { select: { id: true, title: true, startsAt: true } },
        },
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
  const since7 = new Date();
  since7.setDate(since7.getDate() - 7);

  const [sessionsLast30Days, sessionsLast7Days] = await Promise.all([
    prisma.trainingSession.count({
      where: {
        userId: athleteId,
        date: { gte: since30 },
      },
    }),
    prisma.trainingSession.count({
      where: {
        userId: athleteId,
        date: { gte: since7 },
      },
    }),
  ]);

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

  const nextProgrammedSlot = await prisma.trainingSlot.findFirst({
    where: {
      startsAt: { gte: new Date() },
      workoutBlocks: { some: {} },
    },
    include: { workoutBlocks: { orderBy: { order: "asc" } } },
    orderBy: { startsAt: "asc" },
  });

  const nextProgram = nextProgrammedSlot
    ? {
        id: nextProgrammedSlot.id,
        title: nextProgrammedSlot.title,
        startsAt: nextProgrammedSlot.startsAt,
        endsAt: nextProgrammedSlot.endsAt,
        coachName: nextProgrammedSlot.coachName,
        blocks: prescribeBlocks(
          nextProgrammedSlot.workoutBlocks,
          athlete.personalRecords,
        ),
      }
    : null;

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
      inviteSentAt: athlete.inviteSentAt,
      firstLoginAt: athlete.firstLoginAt,
      hasPassword: Boolean(athlete.passwordHash),
    },
    competence,
    loadSuggestions: {
      snatch: recommendLoads(competence.lifts.snatch),
      cleanAndJerk: recommendLoads(competence.lifts.cleanAndJerk),
      frontSquat: recommendLoads(competence.lifts.frontSquat),
      backSquat: recommendLoads(competence.lifts.backSquat),
    },
    movementStats: trackedExercises.map((exercise) => {
      const bestKg = bestForExercise(athlete.personalRecords, exercise);
      return {
        exercise,
        bestKg,
        loads: recommendLoads(bestKg),
      };
    }),
    records: athlete.personalRecords,
    sessions: athlete.trainingSessions,
    sessionsLast30Days,
    sessionsLast7Days,
    nextProgram,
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
