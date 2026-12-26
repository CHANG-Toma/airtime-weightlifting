import { Exercise } from "@prisma/client";
import { roundHalfKg } from "@/lib/analysis/prediction";

export type PrescribeBlock = {
  id: string;
  order: number;
  exercise: Exercise;
  pctOfMax: number;
  sets: number;
  reps: number;
  coachingTip: string | null;
};

export type PrescribedBlock = PrescribeBlock & {
  maxKg: number | null;
  targetKg: number | null;
};

export function bestMaxForExercise(
  records: { exercise: Exercise; weightKg: number }[],
  exercise: Exercise,
): number | null {
  const matches = records.filter((record) => record.exercise === exercise);
  if (matches.length === 0) return null;
  return Math.max(...matches.map((record) => record.weightKg));
}

/** Convertit un % du max en charge cible (kg), arrondi 0,5 kg. */
export function targetFromPct(maxKg: number | null, pctOfMax: number) {
  if (maxKg == null || maxKg <= 0 || pctOfMax <= 0) return null;
  return roundHalfKg((maxKg * pctOfMax) / 100);
}

export function prescribeBlocks(
  blocks: PrescribeBlock[],
  records: { exercise: Exercise; weightKg: number }[],
): PrescribedBlock[] {
  return [...blocks]
    .sort((a, b) => a.order - b.order)
    .map((block) => {
      const maxKg = bestMaxForExercise(records, block.exercise);
      return {
        ...block,
        maxKg,
        targetKg: targetFromPct(maxKg, block.pctOfMax),
      };
    });
}

/** Prochain créneau du jour (ou dernier du jour si tous passés). */
export function pickTodaysSlot<T extends { startsAt: Date }>(
  slots: T[],
  now = new Date(),
): T | null {
  if (slots.length === 0) return null;
  const upcoming = slots
    .filter((slot) => slot.startsAt.getTime() >= now.getTime())
    .sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime());
  if (upcoming[0]) return upcoming[0];
  return [...slots].sort(
    (a, b) => b.startsAt.getTime() - a.startsAt.getTime(),
  )[0];
}

export function startOfDay(date = new Date()) {
  const value = new Date(date);
  value.setHours(0, 0, 0, 0);
  return value;
}

export function endOfDay(date = new Date()) {
  const value = new Date(date);
  value.setHours(23, 59, 59, 999);
  return value;
}
