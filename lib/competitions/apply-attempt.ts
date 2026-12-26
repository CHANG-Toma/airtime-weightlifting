import { weightFieldFor } from "@/lib/competitions/bar-weight";
import { resultHoldEndsAt } from "@/lib/competitions/result-hold";
import {
  attemptOkField,
  type AttemptLift,
  type AttemptNumber,
} from "@/lib/competitions/results";
import { prisma } from "@/lib/db";
import type { Prisma } from "@prisma/client";

/** Enregistre Bon/Nul, +1 progression, coupe le chrono, garde l’athlète à l’écran un moment. */
export async function applyAttemptDecision(options: {
  entryId: string;
  lift: AttemptLift;
  attempt: AttemptNumber;
  success: boolean;
}) {
  const field = attemptOkField[options.lift][options.attempt];
  const weightField = weightFieldFor(options.lift, options.attempt);

  const existing = await prisma.competitionEntry.findUnique({
    where: { id: options.entryId },
  });
  if (!existing) {
    throw new Error("ENTRY_NOT_FOUND");
  }

  const currentWeight = Number(existing[weightField] ?? 0);
  const data: Prisma.CompetitionEntryUpdateInput = {
    [field]: options.success,
    progression: { increment: 1 },
  };

  /** IWF 6.6.3 : après un bon, l’essai suivant est au minimum +1 kg. */
  if (options.success && options.attempt < 3) {
    const nextAttempt = (options.attempt + 1) as AttemptNumber;
    const nextField = weightFieldFor(options.lift, nextAttempt);
    const declaredNext = existing[nextField];
    if (declaredNext != null && Number.isFinite(currentWeight)) {
      const minNext = currentWeight + 1;
      if (declaredNext + 1e-9 < minNext) {
        data[nextField] = minNext;
      }
    }
  }

  const entry = await prisma.competitionEntry.update({
    where: { id: options.entryId },
    data,
  });

  const weight = Number(entry[weightField] ?? 0);

  await prisma.competition.update({
    where: { id: entry.competitionId },
    data: {
      liveClockStartedAt: null,
      // Garde liveEntryId : TV montre encore le résultat.
      liveEntryId: entry.id,
      lastCalledEntryId: entry.id,
      resultHoldUntil: resultHoldEndsAt(),
      resultHoldLift: options.lift,
      resultHoldAttempt: options.attempt,
      resultHoldSuccess: options.success,
      resultHoldWeight: Number.isFinite(weight) ? weight : null,
    },
  });

  return entry;
}
