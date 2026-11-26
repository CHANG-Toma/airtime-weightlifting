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
