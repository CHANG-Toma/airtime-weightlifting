import { Exercise, RecordSource } from "@prisma/client";
import { prisma } from "@/lib/db";

/** Hausse max auto-déclarée (TRAINING) par saisie, anti-inflation. */
export const MAX_SELF_DECLARED_INCREASE_KG = 15;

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

export type SetPersonalMaxResult =
  | { ok: true }
  | { ok: false; reason: "invalid" | "increase_cap" | "competition_floor" };

/**
 * Déclare le max courant (page Max adhérent).
 * - Hausse TRAINING plafonnée (+15 kg).
 * - Ne peut pas effacer un max issu de compétition en baissant.
 */
export async function setPersonalMax(input: {
  userId: string;
  exercise: Exercise;
  weightKg: number;
  achievedAt: Date;
  source?: RecordSource;
}): Promise<SetPersonalMaxResult> {
  if (input.exercise === Exercise.OTHER) return { ok: false, reason: "invalid" };

  const source = input.source ?? RecordSource.TRAINING;

  const best = await prisma.personalRecord.findFirst({
    where: { userId: input.userId, exercise: input.exercise },
    orderBy: { weightKg: "desc" },
  });

  if (best && best.weightKg === input.weightKg) {
    await prisma.personalRecord.update({
      where: { id: best.id },
      data: { achievedAt: input.achievedAt },
    });
    return { ok: true };
  }

  if (
    source === RecordSource.TRAINING &&
    best &&
    input.weightKg > best.weightKg + MAX_SELF_DECLARED_INCREASE_KG
  ) {
    return { ok: false, reason: "increase_cap" };
  }

  const competitionFloor = await prisma.personalRecord.findFirst({
    where: {
      userId: input.userId,
      exercise: input.exercise,
      source: RecordSource.COMPETITION,
    },
    orderBy: { weightKg: "desc" },
    select: { weightKg: true },
  });

  if (
    competitionFloor &&
    input.weightKg < competitionFloor.weightKg
  ) {
    return { ok: false, reason: "competition_floor" };
  }

  await prisma.$transaction(async (tx) => {
    await tx.personalRecord.deleteMany({
      where: {
        userId: input.userId,
        exercise: input.exercise,
        weightKg: { gt: input.weightKg },
        // Ne jamais supprimer un record compétition.
        source: { not: RecordSource.COMPETITION },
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
        source,
      },
    });
  });

  return { ok: true };
}
