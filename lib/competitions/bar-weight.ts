import type { LiveLift } from "@/lib/competitions/live-attempt";
import type { AttemptNumber } from "@/lib/competitions/results";

export function weightFieldFor(
  lift: LiveLift,
  attempt: AttemptNumber,
):
  | "snatch1"
  | "snatch2"
  | "snatch3"
  | "cleanJerk1"
  | "cleanJerk2"
  | "cleanJerk3" {
  if (lift === "snatch") {
    if (attempt === 1) return "snatch1";
    if (attempt === 2) return "snatch2";
    return "snatch3";
  }
  if (attempt === 1) return "cleanJerk1";
  if (attempt === 2) return "cleanJerk2";
  return "cleanJerk3";
}

export function previousAttemptWeight(entry: {
  snatch1: number | null;
  snatch2: number | null;
  snatch3: number | null;
  cleanJerk1: number | null;
  cleanJerk2: number | null;
  cleanJerk3: number | null;
  snatch1Ok: boolean | null;
  snatch2Ok: boolean | null;
  snatch3Ok: boolean | null;
  cleanJerk1Ok: boolean | null;
  cleanJerk2Ok: boolean | null;
  cleanJerk3Ok: boolean | null;
}, lift: LiveLift, attempt: AttemptNumber): {
  weight: number | null;
  ok: boolean | null;
} {
  if (attempt === 1) return { weight: null, ok: null };
  const prev = (attempt - 1) as AttemptNumber;
  if (lift === "snatch") {
    if (prev === 1) return { weight: entry.snatch1, ok: entry.snatch1Ok };
    if (prev === 2) return { weight: entry.snatch2, ok: entry.snatch2Ok };
  } else {
    if (prev === 1) return { weight: entry.cleanJerk1, ok: entry.cleanJerk1Ok };
    if (prev === 2) return { weight: entry.cleanJerk2, ok: entry.cleanJerk2Ok };
  }
  return { weight: null, ok: null };
}

/** Rising bar + règle +1 kg après bon. */
export function computeMinNextWeight(options: {
  barFloorKg: number | null;
  previousWeight: number | null;
  previousOk: boolean | null;
}): number {
  let min = options.barFloorKg ?? 0;
  if (options.previousWeight != null) {
    const floor =
      options.previousOk === true
        ? options.previousWeight + 1
        : options.previousWeight;
    min = Math.max(min, floor);
  }
  return min;
}
