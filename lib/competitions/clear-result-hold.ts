import type { CallingEntry } from "@/lib/competitions/calling-order";
import { isResultHoldActive } from "@/lib/competitions/result-hold";
import { syncCompetitionSessionPhase } from "@/lib/competitions/sync-session-phase";
import { prisma } from "@/lib/db";

const emptyHold = {
  resultHoldUntil: null,
  resultHoldLift: null,
  resultHoldAttempt: null,
  resultHoldSuccess: null,
  resultHoldWeight: null,
} as const;

/**
 * Si le maintien résultat est écoulé : libère le plateau, nettoie les votes,
 * synchronise la phase de séance.
 */
export async function clearExpiredResultHold(competitionId: string) {
  const competition = await prisma.competition.findUnique({
    where: { id: competitionId },
    select: {
      liveEntryId: true,
      resultHoldUntil: true,
      resultHoldLift: true,
      resultHoldAttempt: true,
    },
  });
  if (!competition?.resultHoldUntil) return competition;

  if (isResultHoldActive(competition.resultHoldUntil)) {
    return competition;
  }

  if (
    competition.liveEntryId &&
    competition.resultHoldLift &&
    competition.resultHoldAttempt
  ) {
    await prisma.competitionJudgeVote.deleteMany({
      where: {
        entryId: competition.liveEntryId,
        lift: competition.resultHoldLift,
        attempt: competition.resultHoldAttempt,
      },
    });
  }

  await prisma.competition.update({
    where: { id: competitionId },
    data: {
      liveEntryId: null,
      liveClockStartedAt: null,
      ...emptyHold,
    },
  });

  const presentEntries = (await prisma.competitionEntry.findMany({
    where: {
      competitionId,
      present: true,
      status: { in: ["REGISTERED", "COMPLETED"] },
    },
    include: { user: { select: { name: true } } },
  })) as CallingEntry[];

  await syncCompetitionSessionPhase(competitionId, presentEntries);

  return {
    liveEntryId: null,
    resultHoldUntil: null,
    resultHoldLift: null,
    resultHoldAttempt: null,
  };
}
