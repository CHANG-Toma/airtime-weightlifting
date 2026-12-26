import { weightFieldFor } from "@/lib/competitions/bar-weight";
import { resultHoldEndsAt } from "@/lib/competitions/result-hold";
import {
  attemptOkField,
  type AttemptLift,
  type AttemptNumber,
} from "@/lib/competitions/results";
import { prisma } from "@/lib/db";

/** Enregistre Bon/Nul, +1 progression, coupe le chrono, garde l’athlète à l’écran un moment. */
export async function applyAttemptDecision(options: {
  entryId: string;
  lift: AttemptLift;
  attempt: AttemptNumber;
  success: boolean;
}) {
  const field = attemptOkField[options.lift][options.attempt];
  const weightField = weightFieldFor(options.lift, options.attempt);

  const entry = await prisma.competitionEntry.update({
    where: { id: options.entryId },
    data: {
      [field]: options.success,
      progression: { increment: 1 },
    },
  });

  const weight = Number(entry[weightField] ?? 0);

  await prisma.competition.update({
    where: { id: entry.competitionId },
    data: {
      liveClockStartedAt: null,
      // Garde liveEntryId : TV montre encore le résultat.
      liveEntryId: entry.id,
      resultHoldUntil: resultHoldEndsAt(),
      resultHoldLift: options.lift,
      resultHoldAttempt: options.attempt,
      resultHoldSuccess: options.success,
      resultHoldWeight: Number.isFinite(weight) ? weight : null,
    },
  });

  return entry;
}
