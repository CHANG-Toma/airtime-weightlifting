import { Exercise, Role } from "@prisma/client";
import { estimateNextTotal, recommendLoads } from "@/lib/analysis/prediction";
import type { CallingEntry } from "@/lib/competitions/calling-order";
import { clearExpiredResultHold } from "@/lib/competitions/clear-result-hold";
import { normalizeJudgeCount } from "@/lib/competitions/judge-count";
import { nextLiveAttempt } from "@/lib/competitions/live-attempt";
import { isResultHoldActive } from "@/lib/competitions/result-hold";
import { listPhaseCallingQueue } from "@/lib/competitions/session-phase";
import { syncCompetitionSessionPhase } from "@/lib/competitions/sync-session-phase";
import {
  buildNearbyClubFilters,
  getNearbyCompetitionsCatalog,
} from "@/lib/data/nearby-competitions";
import { prisma } from "@/lib/db";
import {
  endOfDay,
  pickTodaysSlot,
  prescribeBlocks,
  startOfDay,
} from "@/lib/training/prescribe";

/** Littéraux stables (évite undefined si le client Prisma HMR est en retard). */
export const exerciseLabels = {
  SNATCH: "Arraché",
  POWER_SNATCH: "Arraché puissance",
  HANG_SNATCH: "Arraché hang",
  HANG_POWER_SNATCH: "Arraché hang puissance",
  SNATCH_PULL: "Tiré arraché",
  SNATCH_BALANCE: "Snatch balance",
  CLEAN_AND_JERK: "Épaulé-jeté",
  CLEAN: "Épaulé",
  POWER_CLEAN: "Épaulé puissance",
  HANG_CLEAN: "Épaulé hang",
  HANG_POWER_CLEAN: "Épaulé hang puissance",
  CLEAN_PULL: "Tiré épaulé",
  PUSH_PRESS: "Push press",
  PUSH_JERK: "Push jerk",
  SPLIT_JERK: "Split jerk",
  SHOULDER_PRESS: "Développé militaire",
  FRONT_SQUAT: "Squat avant",
  BACK_SQUAT: "Squat arrière",
  OVERHEAD_SQUAT: "Squat overhead",
  DEADLIFT: "Soulevé de terre",
  OTHER: "Autre",
} as const satisfies Record<Exercise, string>;

/** Termes CrossFit / haltéro EN. */
export const exerciseLabelsEn = {
  SNATCH: "Snatch",
  POWER_SNATCH: "Power Snatch",
  HANG_SNATCH: "Hang Snatch",
  HANG_POWER_SNATCH: "Hang Power Snatch",
  SNATCH_PULL: "Snatch Pull",
  SNATCH_BALANCE: "Snatch Balance",
  CLEAN_AND_JERK: "Clean & Jerk",
  CLEAN: "Clean",
  POWER_CLEAN: "Power Clean",
  HANG_CLEAN: "Hang Clean",
  HANG_POWER_CLEAN: "Hang Power Clean",
  CLEAN_PULL: "Clean Pull",
  PUSH_PRESS: "Push Press",
  PUSH_JERK: "Push Jerk",
  SPLIT_JERK: "Split Jerk",
  SHOULDER_PRESS: "Shoulder Press",
  FRONT_SQUAT: "Front Squat",
  BACK_SQUAT: "Back Squat",
  OVERHEAD_SQUAT: "Overhead Squat",
  DEADLIFT: "Deadlift",
  OTHER: "Other",
} as const satisfies Record<Exercise, string>;

export function labelExercise(exercise: Exercise): string {
  return exerciseLabels[exercise] ?? String(exercise);
}

export function labelExerciseEn(exercise: Exercise): string {
  return exerciseLabelsEn[exercise] ?? String(exercise);
}

/** Mouvements suivis pour la fiche stats coach (hors OTHER). */
export const trackedExercises = [
  "SNATCH",
  "POWER_SNATCH",
  "HANG_SNATCH",
  "HANG_POWER_SNATCH",
  "SNATCH_PULL",
  "SNATCH_BALANCE",
  "CLEAN_AND_JERK",
  "CLEAN",
  "POWER_CLEAN",
  "HANG_CLEAN",
  "HANG_POWER_CLEAN",
  "CLEAN_PULL",
  "PUSH_PRESS",
  "PUSH_JERK",
  "SPLIT_JERK",
  "SHOULDER_PRESS",
  "FRONT_SQUAT",
  "BACK_SQUAT",
  "OVERHEAD_SQUAT",
  "DEADLIFT",
] as const satisfies readonly Exercise[];

export const exerciseGroups = {
  olympic: ["SNATCH", "CLEAN", "CLEAN_AND_JERK"],
  strength: ["FRONT_SQUAT", "BACK_SQUAT", "DEADLIFT", "SHOULDER_PRESS"],
  accessory: [
    "POWER_SNATCH",
    "HANG_SNATCH",
    "HANG_POWER_SNATCH",
    "SNATCH_PULL",
    "SNATCH_BALANCE",
    "POWER_CLEAN",
    "HANG_CLEAN",
    "HANG_POWER_CLEAN",
    "CLEAN_PULL",
    "PUSH_PRESS",
    "PUSH_JERK",
    "SPLIT_JERK",
    "OVERHEAD_SQUAT",
  ],
} as const satisfies Record<string, readonly Exercise[]>;

/** Catégories Max adhérent (filtres UI). Un mouvement = une seule catégorie. */
export const adherentMaxCategories = {
  force: [
    "FRONT_SQUAT",
    "BACK_SQUAT",
    "DEADLIFT",
    "OVERHEAD_SQUAT",
    "SHOULDER_PRESS",
  ],
  snatch: [
    "SNATCH",
    "POWER_SNATCH",
    "HANG_SNATCH",
    "HANG_POWER_SNATCH",
    "SNATCH_PULL",
    "SNATCH_BALANCE",
  ],
  clean: [
    "CLEAN",
    "CLEAN_AND_JERK",
    "POWER_CLEAN",
    "HANG_CLEAN",
    "HANG_POWER_CLEAN",
    "CLEAN_PULL",
  ],
  jerk: ["PUSH_PRESS", "PUSH_JERK", "SPLIT_JERK"],
} as const satisfies Record<string, readonly Exercise[]>;

export type AdherentMaxCategory = keyof typeof adherentMaxCategories;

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
  const since = new Date();
  since.setMonth(since.getMonth() - 12);
  const weekStart = startOfWeek();
  const since30 = new Date();
  since30.setDate(since30.getDate() - 30);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [
    user,
    allRecords,
    sessions,
    progress,
    sessionsThisWeek,
    sessionsLast30Days,
    nextEntry,
  ] = await Promise.all([
    prisma.user.findUniqueOrThrow({
      where: { id: userId },
      include: { profile: true },
    }),
    prisma.personalRecord.findMany({
      where: { userId },
      orderBy: { weightKg: "desc" },
    }),
    prisma.trainingSession.findMany({
      where: { userId },
      include: { sets: true },
      orderBy: { date: "desc" },
      take: 6,
    }),
    prisma.personalRecord.findMany({
      where: { userId, achievedAt: { gte: since } },
      orderBy: { achievedAt: "asc" },
      take: 40,
    }),
    prisma.trainingSession.count({
      where: { userId, date: { gte: weekStart } },
    }),
    prisma.trainingSession.count({
      where: { userId, date: { gte: since30 } },
    }),
    prisma.competitionEntry.findFirst({
      where: {
        userId,
        competition: { date: { gte: today } },
      },
      include: { competition: true },
      orderBy: { competition: { date: "asc" } },
    }),
  ]);

  const { analyzeCompetence } = await import("@/lib/analysis/competence");
  const competence = analyzeCompetence({
    records: allRecords,
    sessionsLast30Days,
  });

  const focus = competence.insights.find((i) => i.kind === "focus") ?? null;
  const strength =
    competence.insights.find((i) => i.kind === "strength") ?? null;

  const records = (
    [
      Exercise.SNATCH,
      Exercise.CLEAN_AND_JERK, 
      Exercise.FRONT_SQUAT,
      Exercise.BACK_SQUAT,
    ] as const
  )
    .map((exercise) => {
      const best = allRecords.find((r) => r.exercise === exercise);
      return best
        ? {
            id: best.id,
            exercise,
            weightKg: best.weightKg,
            achievedAt: best.achievedAt,
            source: best.source,
          }
        : null;
    })
    .filter((r): r is NonNullable<typeof r> => r != null);

  const prediction = estimateNextTotal({
    currentTotal: competence.lifts.total,
    sessionsLast30Days,
  });

  const calendarFrom = startOfDay(today);
  calendarFrom.setDate(calendarFrom.getDate() - 45);
  const calendarTo = endOfDay(today);
  calendarTo.setDate(calendarTo.getDate() + 60);

  const calendarSlots = await prisma.trainingSlot.findMany({
    where: {
      startsAt: { gte: calendarFrom, lte: calendarTo },
    },
    include: {
      workoutBlocks: { orderBy: { order: "asc" } },
    },
    orderBy: { startsAt: "asc" },
  });

  const allBlockIds = calendarSlots.flatMap((slot) =>
    slot.workoutBlocks.map((block) => block.id),
  );
  const scoredRows =
    allBlockIds.length === 0
      ? []
      : await prisma.sessionSet.findMany({
          where: {
            workoutBlockId: { in: allBlockIds },
            session: { userId },
          },
          select: { workoutBlockId: true, weightKg: true },
        });
  const scoredByBlock = new Map<string, number>();
  for (const row of scoredRows) {
    if (row.workoutBlockId) scoredByBlock.set(row.workoutBlockId, row.weightKg);
  }

  const trainingCalendar = calendarSlots.map((slot) => ({
    id: slot.id,
    title: slot.title,
    notes: slot.notes,
    startsAt: slot.startsAt,
    endsAt: slot.endsAt,
    coachName: slot.coachName,
    blocks: prescribeBlocks(slot.workoutBlocks, allRecords).map((block) => ({
      ...block,
      scoredKg: scoredByBlock.get(block.id) ?? null,
    })),
  }));

  const todaysSlot = pickTodaysSlot(
    calendarSlots.filter(
      (slot) =>
        slot.startsAt >= startOfDay(today) && slot.startsAt <= endOfDay(today),
    ),
  );
  const todayWorkout = todaysSlot
    ? trainingCalendar.find((slot) => slot.id === todaysSlot.id) ?? null
    : null;

  const movementStats = trackedExercises.map((exercise) => {
    const bestKg = bestRecord(allRecords, exercise);
    return {
      exercise,
      bestKg,
      loads: recommendLoads(bestKg),
    };
  });

  return {
    user,
    records,
    sessions,
    progress,
    lifts: competence.lifts,
    focus,
    strength,
    sessionsThisWeek,
    prediction,
    todayWorkout,
    trainingCalendar,
    movementStats,
    nextCompetition: nextEntry
      ? {
          name: nextEntry.competition.name,
          date: nextEntry.competition.date,
          location: nextEntry.competition.location,
          declaredTotal: nextEntry.declaredTotal,
          category: nextEntry.category,
        }
      : null,
  };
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
  const [athletes, recentSessions, competitions, publicCount] =
    await Promise.all([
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
        take: 5,
      }),
      prisma.publicResult.count(),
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

  const priorities = [
    ...healthAlerts.map((athlete) => ({
      id: `health-${athlete.id}`,
      athleteId: athlete.id,
      name: athlete.name,
      kind: "health" as const,
      expiresAt: athlete.profile?.healthAttestationExpiresAt ?? null,
    })),
    ...membershipAlerts.map((athlete) => ({
      id: `membership-${athlete.id}`,
      athleteId: athlete.id,
      name: athlete.name,
      kind: "membership" as const,
      expiresAt: athlete.profile?.membershipExpiresAt ?? null,
    })),
  ]
    .sort((a, b) => {
      const aTime = a.expiresAt?.getTime() ?? Number.MAX_SAFE_INTEGER;
      const bTime = b.expiresAt?.getTime() ?? Number.MAX_SAFE_INTEGER;
      return aTime - bTime;
    })
    .slice(0, 6);

  const absentThisWeek = group.filter((athlete) => !athlete.activeThisWeek);
  const presentThisWeek = group.filter((athlete) => athlete.activeThisWeek);

  return {
    kpis: {
      athleteCount: athletes.length,
      activeThisWeek,
      sessionTargetPct: 80,
      healthAlertCount: healthAlerts.length,
      membershipAlertCount: membershipAlerts.length,
      urgentCount: healthAlerts.length + membershipAlerts.length,
      upcomingCompetitionCount: competitions.length,
      asOf: today,
    },
    group,
    priorities,
    presence: {
      present: presentThisWeek,
      absent: absentThisWeek,
    },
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
    nextCompetition: competitions[0] ?? null,
    smart: {
      adoptionPct:
        athletes.length === 0
          ? 0
          : Math.round((activeThisWeek / athletes.length) * 100),
      adoptionTarget: 80,
      predictionStatus: publicCount > 0 ? "prototype" : "pending-data",
      predictionTargetErrorPct: 5,
      publicResultsCount: publicCount,
    },
    deadlineReminders: competitions.filter((c) => {
      if (!c.entryDeadline) return false;
      const in7 = daysFromNow(7);
      return c.entryDeadline <= in7 && c.entryDeadline >= today;
    }),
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
      membershipPaid: athlete.profile?.membershipPaid ?? false,
      guardianContact: athlete.profile?.guardianContact ?? null,
      healthUrgent: healthExpires != null && healthExpires <= healthLimit,
      membershipUrgent:
        membershipExpires != null && membershipExpires <= membershipLimit,
    };
  });
}

export async function getCoachTrainingBoard() {
  const now = new Date();
  const slots = await prisma.trainingSlot.findMany({
    include: {
      reservations: {
        include: { user: { select: { id: true, name: true, role: true } } },
        orderBy: { createdAt: "asc" },
      },
      workoutBlocks: { orderBy: { order: "asc" } },
      _count: { select: { reservations: true, workoutBlocks: true } },
    },
    orderBy: { startsAt: "asc" },
  });

  const upcoming = slots.filter((slot) => slot.startsAt >= now);
  const past = slots
    .filter((slot) => slot.startsAt < now)
    .sort((a, b) => b.startsAt.getTime() - a.startsAt.getTime());

  return {
    upcoming,
    past,
    counts: {
      upcoming: upcoming.length,
      past: past.length,
      reservedUpcoming: upcoming.reduce(
        (sum, slot) => sum + slot._count.reservations,
        0,
      ),
    },
  };
}

export async function getCompetitionSession(competitionId: string) {
  await clearExpiredResultHold(competitionId);

  const competition = await prisma.competition.findUnique({
    where: { id: competitionId },
    include: {
      entries: {
        include: {
          user: { select: { id: true, name: true } },
        },
        orderBy: [{ category: "asc" }, { declaredTotal: "desc" }],
      },
    },
  });

  if (!competition) return null;

  const liveEntries = competition.entries.filter(
    (entry) => entry.status === "REGISTERED" || entry.status === "COMPLETED",
  );

  const presentEntries = liveEntries.filter((entry) => entry.present === true);

  const callingEntries = presentEntries as CallingEntry[];
  const synced = await syncCompetitionSessionPhase(
    competition.id,
    callingEntries,
  );
  const { phase, queue: callingQueue } = listPhaseCallingQueue(
    callingEntries,
    synced.pauseEndsAt,
  );

  const holding = isResultHoldActive(competition.resultHoldUntil);
  const liveEntryId =
    holding || phase.kind === "lift" ? competition.liveEntryId : null;
  const liveClockStartedAt =
    phase.kind === "lift" && !holding
      ? competition.liveClockStartedAt
      : null;

  const focusedLive =
    liveEntryId == null
      ? null
      : (presentEntries.find((entry) => entry.id === liveEntryId) ?? null);

  const holdLift =
    competition.resultHoldLift === "snatch" ||
    competition.resultHoldLift === "cleanJerk"
      ? competition.resultHoldLift
      : null;
  const holdAttempt =
    competition.resultHoldAttempt === 1 ||
    competition.resultHoldAttempt === 2 ||
    competition.resultHoldAttempt === 3
      ? competition.resultHoldAttempt
      : null;

  const focusLive =
    holding && focusedLive && holdLift && holdAttempt
      ? {
          lift: holdLift,
          attempt: holdAttempt,
          weight: competition.resultHoldWeight,
          ok: competition.resultHoldSuccess,
        }
      : focusedLive && liveClockStartedAt
        ? nextLiveAttempt(focusedLive)
        : null;

  const liveVotes =
    focusedLive && focusLive && focusLive.weight != null
      ? await loadLiveJudgeVotes({
          competitionId,
          entryId: focusedLive.id,
          lift: focusLive.lift,
          attempt: focusLive.attempt,
        })
      : [];

  return {
    competition: {
      id: competition.id,
      name: competition.name,
      date: competition.date,
      location: competition.location,
      liveEntryId,
      liveClockStartedAt,
      lastCalledEntryId: competition.lastCalledEntryId,
      barFloorKg: competition.barFloorKg,
      sessionPauseEndsAt: synced.pauseEndsAt,
      sessionPhaseKey: synced.phaseKey,
      resultHoldUntil: competition.resultHoldUntil,
      resultHoldSuccess: competition.resultHoldSuccess,
      judgeCount: normalizeJudgeCount(competition.judgeCount),
    },
    sessionPhase: phase,
    resultHoldActive: holding,
    focus: focusLive,
    entries: liveEntries,
    presentEntries,
    liveVotes,
    callingQueue,
  };
}

async function loadLiveJudgeVotes(options: {
  competitionId: string;
  entryId: string;
  lift: string;
  attempt: number;
}) {
  return prisma.competitionJudgeVote.findMany({
    where: {
      competitionId: options.competitionId,
      entryId: options.entryId,
      lift: options.lift,
      attempt: options.attempt,
    },
    select: { judgeIndex: true, success: true },
    orderBy: { judgeIndex: "asc" },
  });
}

/** Affichage TV salle : athlète appelé seulement (pas de fallback). */
export async function getCompetitionDisplay(competitionId: string) {
  const session = await getCompetitionSession(competitionId);
  if (!session) return null;

  const focused =
    session.presentEntries.find(
      (entry) => entry.id === session.competition.liveEntryId,
    ) ?? null;
  const nextUp = session.resultHoldActive
    ? null
    : (session.callingQueue[0] ?? null);

  return {
    competition: session.competition,
    entry: focused,
    presentCount: session.presentEntries.length,
    focus: session.focus,
    votes: session.liveVotes,
    nextUp,
    sessionPhase: session.sessionPhase,
    resultHoldActive: session.resultHoldActive,
  };
}

/** Pupitre juge : même état live, sans auth coach. */
export async function getCompetitionJudgePanel(competitionId: string) {
  return getCompetitionDisplay(competitionId);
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

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcoming = competitions
    .filter((competition) => competition.date >= today)
    .sort((a, b) => a.date.getTime() - b.date.getTime());

  const past = competitions
    .filter((competition) => competition.date < today)
    .sort((a, b) => b.date.getTime() - a.date.getTime());

  const athletes = await prisma.user.findMany({
    where: { role: Role.ADHERENT },
    include: { profile: true },
    orderBy: { name: "asc" },
  });

  const clubByKey = new Map(
    competitions.map((competition) => [
      `${competition.name}|${competition.date.toISOString().slice(0, 10)}`,
      competition,
    ] as const),
  );

  const nearbyCatalog = await getNearbyCompetitionsCatalog();
  const idfUpcoming = nearbyCatalog.meets.filter(
    (meet) => meet.timing === "upcoming",
  );
  const idfRecent = nearbyCatalog.meets.filter(
    (meet) => meet.timing === "recent",
  );
  const idfMeets = idfUpcoming.length > 0 ? idfUpcoming : idfRecent;
  const nearby = idfMeets.map((meet) => {
    const club = clubByKey.get(`${meet.name}|${meet.date}`);
    return {
      ...meet,
      alreadyImported: club != null,
      competitionId: club?.id ?? null,
      registeredUserIds: club?.entries.map((entry) => entry.userId) ?? [],
    };
  });
  const nearbyClubs = buildNearbyClubFilters(nearby);

  return {
    upcoming,
    past,
    nearby,
    nearbyClubs,
    nearbyShowingRecent: idfUpcoming.length === 0 && idfRecent.length > 0,
    nearbyMeta: {
      source: nearbyCatalog.source,
      fetchedAt: nearbyCatalog.fetchedAt,
      error: nearbyCatalog.error,
      liveUpcomingCount: nearbyCatalog.liveUpcomingCount,
    },
    athletes: athletes.map((athlete) => ({
      id: athlete.id,
      name: athlete.name,
      weightCategory: athlete.profile?.weightCategory ?? null,
      ffhmLicence: athlete.profile?.ffhmLicence ?? null,
      healthAttestationExpiresAt:
        athlete.profile?.healthAttestationExpiresAt ?? null,
      membershipExpiresAt: athlete.profile?.membershipExpiresAt ?? null,
      membershipPaid: athlete.profile?.membershipPaid ?? false,
    })),
    counts: {
      upcoming: upcoming.length,
      past: past.length,
      nearby: nearby.length,
      entriesUpcoming: upcoming.reduce((sum, c) => sum + c.entries.length, 0),
      entriesPast: past.reduce((sum, c) => sum + c.entries.length, 0),
    },
  };
}
