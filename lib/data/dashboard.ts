import { Exercise, Role } from "@prisma/client";
import { prisma } from "@/lib/db";

export const exerciseLabels: Record<Exercise, string> = {
  SNATCH: "Arraché",
  CLEAN_AND_JERK: "Épaulé-jeté",
  FRONT_SQUAT: "Squat avant",
  BACK_SQUAT: "Squat arrière",
  OTHER: "Autre",
};

const HEALTH_ALERT_DAYS = 30;
const MEMBERSHIP_ALERT_DAYS = 30;
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

function daysFromNow(days: number) {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return date;
}

function startOfWeek() {
  return new Date(Date.now() - WEEK_MS);
}

function bestRecord(
  records: { exercise: Exercise; weightKg: number }[],
  exercise: Exercise,
) {
  const match = records.find((record) => record.exercise === exercise);
  return match?.weightKg ?? null;
}

function totalFromRecords(records: { exercise: Exercise; weightKg: number }[]) {
  const snatch = bestRecord(records, Exercise.SNATCH);
  const cleanAndJerk = bestRecord(records, Exercise.CLEAN_AND_JERK);
  if (snatch == null || cleanAndJerk == null) return null;
  return snatch + cleanAndJerk;
}

export async function getAdherentDashboard(userId: string) {
  const [user, records, sessions] = await Promise.all([
    prisma.user.findUniqueOrThrow({
      where: { id: userId },
      include: { profile: true },
    }),
    prisma.personalRecord.findMany({
      where: { userId },
      orderBy: { achievedAt: "desc" },
      take: 6,
    }),
    prisma.trainingSession.findMany({
      where: { userId },
      include: { sets: true },
      orderBy: { date: "desc" },
      take: 5,
    }),
  ]);

  return { user, records, sessions };
}

async function loadAthletesWithRecords() {
  return prisma.user.findMany({
    where: { role: Role.ADHERENT },
    include: {
      profile: true,
      personalRecords: {
        orderBy: { weightKg: "desc" },
      },
      trainingSessions: {
        select: { id: true, date: true },
        orderBy: { date: "desc" },
        take: 1,
      },
    },
    orderBy: { name: "asc" },
  });
}

function isWithinWeek(date: Date | null | undefined) {
  if (!date) return false;
  return date >= startOfWeek();
}

export async function getCoachOverview() {
  const [athletes, recentSessions, competitions] = await Promise.all([
    loadAthletesWithRecords(),
    prisma.trainingSession.findMany({
      include: {
        user: { select: { id: true, name: true } },
        sets: true,
      },
      orderBy: { date: "desc" },
      take: 8,
    }),
    prisma.competition.findMany({
      where: { date: { gte: new Date() } },
      include: {
        _count: { select: { entries: true } },
      },
      orderBy: { date: "asc" },
      take: 3,
    }),
  ]);

  const healthLimit = daysFromNow(HEALTH_ALERT_DAYS);
  const membershipLimit = daysFromNow(MEMBERSHIP_ALERT_DAYS);
  const today = daysFromNow(0);

  const healthAlerts = athletes.filter((athlete) => {
    const expires = athlete.profile?.healthAttestationExpiresAt;
    return expires != null && expires <= healthLimit;
  });

  const membershipAlerts = athletes.filter((athlete) => {
    const expires = athlete.profile?.membershipExpiresAt;
    return expires != null && expires <= membershipLimit;
  });

  const activeThisWeek = athletes.filter((athlete) =>
    isWithinWeek(athlete.trainingSessions[0]?.date),
  ).length;

  const group = athletes.map((athlete) => {
    const records = athlete.personalRecords;
    const lastSessionAt = athlete.trainingSessions[0]?.date ?? null;
    return {
      id: athlete.id,
      name: athlete.name,
      weightCategory: athlete.profile?.weightCategory ?? null,
      bodyWeightKg: athlete.profile?.bodyWeightKg ?? null,
      ffhmLicence: athlete.profile?.ffhmLicence ?? null,
      snatch: bestRecord(records, Exercise.SNATCH),
      cleanAndJerk: bestRecord(records, Exercise.CLEAN_AND_JERK),
      total: totalFromRecords(records),
      lastSessionAt,
      activeThisWeek: isWithinWeek(lastSessionAt),
      healthExpiresAt: athlete.profile?.healthAttestationExpiresAt ?? null,
      membershipExpiresAt: athlete.profile?.membershipExpiresAt ?? null,
      isMinor: Boolean(athlete.profile?.guardianContact),
    };
  });

  return {
    kpis: {
      athleteCount: athletes.length,
      activeThisWeek,
      sessionTargetPct: 80,
      healthAlertCount: healthAlerts.length,
      membershipAlertCount: membershipAlerts.length,
      upcomingCompetitionCount: competitions.length,
      asOf: today,
    },
    group,
    healthAlerts: healthAlerts.map((athlete) => ({
      id: athlete.id,
      name: athlete.name,
      expiresAt: athlete.profile?.healthAttestationExpiresAt ?? null,
      type: athlete.profile?.healthAttestationType ?? null,
    })),
    membershipAlerts: membershipAlerts.map((athlete) => ({
      id: athlete.id,
      name: athlete.name,
      expiresAt: athlete.profile?.membershipExpiresAt ?? null,
    })),
    recentSessions,
    competitions,
  };
}

export async function getCoachAthletes() {
  const athletes = await loadAthletesWithRecords();

  return athletes.map((athlete) => {
    const birthDate = athlete.profile?.birthDate ?? null;
    const age =
      birthDate == null
        ? null
        : Math.floor(
            (Date.now() - birthDate.getTime()) / (365.25 * 24 * 60 * 60 * 1000),
          );

    return {
      id: athlete.id,
      name: athlete.name,
      email: athlete.email,
      birthDate,
      age,
      weightCategory: athlete.profile?.weightCategory ?? null,
      ffhmLicence: athlete.profile?.ffhmLicence ?? null,
      guardianContact: athlete.profile?.guardianContact ?? null,
      bodyWeightKg: athlete.profile?.bodyWeightKg ?? null,
      healthAttestationType: athlete.profile?.healthAttestationType ?? null,
      healthAttestationExpiresAt:
        athlete.profile?.healthAttestationExpiresAt ?? null,
      membershipExpiresAt: athlete.profile?.membershipExpiresAt ?? null,
      snatch: bestRecord(athlete.personalRecords, Exercise.SNATCH),
      cleanAndJerk: bestRecord(
        athlete.personalRecords,
        Exercise.CLEAN_AND_JERK,
      ),
      total: totalFromRecords(athlete.personalRecords),
      lastSessionAt: athlete.trainingSessions[0]?.date ?? null,
    };
  });
}

export async function getCoachHealth() {
  const athletes = await prisma.user.findMany({
    where: { role: Role.ADHERENT },
    include: { profile: true },
    orderBy: { name: "asc" },
  });

  const healthLimit = daysFromNow(HEALTH_ALERT_DAYS);
  const membershipLimit = daysFromNow(MEMBERSHIP_ALERT_DAYS);

  return athletes.map((athlete) => {
    const healthExpires = athlete.profile?.healthAttestationExpiresAt ?? null;
    const membershipExpires = athlete.profile?.membershipExpiresAt ?? null;

    return {
      id: athlete.id,
      name: athlete.name,
      healthAttestationType: athlete.profile?.healthAttestationType ?? null,
      healthExpiresAt: healthExpires,
      membershipExpiresAt: membershipExpires,
      guardianContact: athlete.profile?.guardianContact ?? null,
      healthUrgent: healthExpires != null && healthExpires <= healthLimit,
      membershipUrgent:
        membershipExpires != null && membershipExpires <= membershipLimit,
    };
  });
}

export async function getCoachCompetitions() {
  const competitions = await prisma.competition.findMany({
    include: {
      entries: {
        include: {
          user: { select: { id: true, name: true } },
        },
        orderBy: { createdAt: "asc" },
      },
    },
    orderBy: { date: "asc" },
  });

  return competitions;
}

/** @deprecated Prefer getCoachOverview for the coach home. */
export async function getCoachDashboard() {
  return getCoachOverview();
}
