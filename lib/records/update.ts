import { Exercise, RecordSource } from "@prisma/client";
import { prisma } from "@/lib/db";

/** US-03: met à jour le record si la charge dépasse le meilleur connu. */
export async function maybeUpdatePersonalRecord(input: {
  userId: string;
  exercise: Exercise;
  weightKg: number;
  achievedAt: Date;
  source?: RecordSource;
}) {
  if (input.exercise === Exercise.OTHER) return false;

  const best = await prisma.personalRecord.findFirst({
    where: { userId: input.userId, exercise: input.exercise },
    orderBy: { weightKg: "desc" },
  });

  if (best && best.weightKg >= input.weightKg) return false;

  await prisma.personalRecord.create({
    data: {
      userId: input.userId,
      exercise: input.exercise,
      weightKg: input.weightKg,
      achievedAt: input.achievedAt,
      source: input.source ?? RecordSource.TRAINING,
    },
  });

  return true;
}

/**
 * Déclare le max courant (page Max adhérent).
 * Accepte une hausse ou une baisse : les charges strictement au-dessus sont retirées.
 */
export async function setPersonalMax(input: {
  userId: string;
  exercise: Exercise;
  weightKg: number;
  achievedAt: Date;
  source?: RecordSource;
}) {
  if (input.exercise === Exercise.OTHER) return false;

  const best = await prisma.personalRecord.findFirst({
    where: { userId: input.userId, exercise: input.exercise },
    orderBy: { weightKg: "desc" },
  });

  if (best && best.weightKg === input.weightKg) {
    await prisma.personalRecord.update({
      where: { id: best.id },
      data: { achievedAt: input.achievedAt },
    });
    return true;
  }

  await prisma.$transaction(async (tx) => {
    await tx.personalRecord.deleteMany({
      where: {
        userId: input.userId,
        exercise: input.exercise,
        weightKg: { gt: input.weightKg },
      },
    });

    const same = await tx.personalRecord.findFirst({
      where: {
        userId: input.userId,
        exercise: input.exercise,
        weightKg: input.weightKg,
      },
      orderBy: { achievedAt: "desc" },
    });

    if (same) {
      await tx.personalRecord.update({
        where: { id: same.id },
        data: { achievedAt: input.achievedAt },
      });
      return;
    }

    await tx.personalRecord.create({
      data: {
        userId: input.userId,
        exercise: input.exercise,
        weightKg: input.weightKg,
        achievedAt: input.achievedAt,
        source: input.source ?? RecordSource.TRAINING,
      },
    });
  });

  return true;
}
