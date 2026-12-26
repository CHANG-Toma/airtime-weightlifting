import { EntryStatus, Exercise, RecordSource, type CompetitionEntry } from "@prisma/client";
import {
  bestLiftFromAttempts,
  computeCompetitionTotal,
} from "@/lib/analysis/prediction";
import { prisma } from "@/lib/db";
import { maybeUpdatePersonalRecord } from "@/lib/records/update";

export type AttemptLift = "snatch" | "cleanJerk";
export type AttemptNumber = 1 | 2 | 3;

export const attemptOkField = {
  snatch: {
    1: "snatch1Ok",
    2: "snatch2Ok",
    3: "snatch3Ok",
  },
  cleanJerk: {
    1: "cleanJerk1Ok",
    2: "cleanJerk2Ok",
    3: "cleanJerk3Ok",
  },
} as const satisfies Record<
  AttemptLift,
  Record<AttemptNumber, keyof CompetitionEntry>
>;

export function entryAttemptWeights(entry: {
  snatch1: number | null;
  snatch2: number | null;
  snatch3: number | null;
  cleanJerk1: number | null;
  cleanJerk2: number | null;
  cleanJerk3: number | null;
  snatch1Ok?: boolean | null;
  snatch2Ok?: boolean | null;
  snatch3Ok?: boolean | null;
  cleanJerk1Ok?: boolean | null;
  cleanJerk2Ok?: boolean | null;
  cleanJerk3Ok?: boolean | null;
}) {
  return {
    snatch: [entry.snatch1, entry.snatch2, entry.snatch3] as const,
    cleanJerk: [entry.cleanJerk1, entry.cleanJerk2, entry.cleanJerk3] as const,
    snatchOks: [entry.snatch1Ok, entry.snatch2Ok, entry.snatch3Ok] as const,
    cleanJerkOks: [
      entry.cleanJerk1Ok,
      entry.cleanJerk2Ok,
      entry.cleanJerk3Ok,
    ] as const,
  };
}

export async function applyEntryResultAndRecords(entryId: string) {
  const entry = await prisma.competitionEntry.findUniqueOrThrow({
    where: { id: entryId },
    include: { competition: true },
  });

  const { snatch, cleanJerk, snatchOks, cleanJerkOks } =
    entryAttemptWeights(entry);

  const resultTotal = computeCompetitionTotal(
    [...snatch],
    [...cleanJerk],
    [...snatchOks],
    [...cleanJerkOks],
  );

  const updated = await prisma.competitionEntry.update({
    where: { id: entryId },
    data: {
      resultTotal,
      status: EntryStatus.COMPLETED,
      present: entry.present ?? true,
    },
    include: { competition: true },
  });

  const snatchBest = bestLiftFromAttempts([...snatch], [...snatchOks]);
  const cjBest = bestLiftFromAttempts([...cleanJerk], [...cleanJerkOks]);

  if (snatchBest != null) {
    await maybeUpdatePersonalRecord({
      userId: updated.userId,
      exercise: Exercise.SNATCH,
      weightKg: snatchBest,
      achievedAt: updated.competition.date,
      source: RecordSource.COMPETITION,
    });
  }
  if (cjBest != null) {
    await maybeUpdatePersonalRecord({
      userId: updated.userId,
      exercise: Exercise.CLEAN_AND_JERK,
      weightKg: cjBest,
      achievedAt: updated.competition.date,
      source: RecordSource.COMPETITION,
    });
  }

  return { entry: updated, resultTotal };
}

export function revalidateCompetitionPaths(
  competitionId: string,
  userId?: string,
) {
  return {
    list: "/dashboard/coach/competitions",
    session: `/dashboard/coach/competitions/${competitionId}/seance`,
    athlete: userId ? `/dashboard/coach/adherents/${userId}` : null,
  };
}
