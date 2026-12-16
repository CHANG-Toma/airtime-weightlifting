import type { CallingEntry } from "@/lib/competitions/calling-order";
import {
  attemptOkField,
  type AttemptLift,
  type AttemptNumber,
} from "@/lib/competitions/results";
import { syncCompetitionSessionPhase } from "@/lib/competitions/sync-session-phase";
import { prisma } from "@/lib/db";

/** Enregistre Bon/Nul, +1 progression, coupe le chrono. */
export async function applyAttemptDecision(options: {
  entryId: string;
  lift: AttemptLift;
  attempt: AttemptNumber;
  success: boolean;
}) {
  const field = attemptOkField[options.lift][options.attempt];
  const entry = await prisma.competitionEntry.update({
    where: { id: options.entryId },
    data: {
      [field]: options.success,
      progression: { increment: 1 },
    },
  });

  await prisma.competitionJudgeVote.deleteMany({
    where: {
      entryId: options.entryId,
      lift: options.lift,
      attempt: options.attempt,
    },
  });

  await prisma.competition.update({
    where: { id: entry.competitionId },
    data: {
      liveClockStartedAt: null,
      // Après l’essai, l’athlète n’est plus “appelé” jusqu’au prochain call.
      liveEntryId: null,
    },
  });

  const presentEntries = (await prisma.competitionEntry.findMany({
    where: {
      competitionId: entry.competitionId,
      present: true,
      status: { in: ["REGISTERED", "COMPLETED"] },
    },
    include: { user: { select: { name: true } } },
  })) as CallingEntry[];

  await syncCompetitionSessionPhase(entry.competitionId, presentEntries);

  return entry;
}
