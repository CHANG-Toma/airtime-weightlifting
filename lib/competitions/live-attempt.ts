import {
  computeMinNextWeight,
  previousAttemptWeight,
} from "@/lib/competitions/bar-weight";

export type LiveLift = "snatch" | "cleanJerk";
export type LiveAttemptNumber = 1 | 2 | 3;

export type LiveAttemptBars = {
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
};

export type LiveAttemptFocus = {
  lift: LiveLift;
  attempt: LiveAttemptNumber;
  weight: number | null;
  ok: boolean | null;
};

const LIFT_ORDER: LiveLift[] = ["snatch", "cleanJerk"];
const ATTEMPT_ORDER: LiveAttemptNumber[] = [1, 2, 3];

export function attemptJudged(ok: boolean | null): boolean {
  return ok === true || ok === false;
}

export function attemptBar(
  entry: LiveAttemptBars,
  lift: LiveLift,
  attempt: LiveAttemptNumber,
): { weight: number | null; ok: boolean | null } {
  if (lift === "snatch") {
    if (attempt === 1) return { weight: entry.snatch1, ok: entry.snatch1Ok };
    if (attempt === 2) return { weight: entry.snatch2, ok: entry.snatch2Ok };
    return { weight: entry.snatch3, ok: entry.snatch3Ok };
  }
  if (attempt === 1) return { weight: entry.cleanJerk1, ok: entry.cleanJerk1Ok };
  if (attempt === 2) return { weight: entry.cleanJerk2, ok: entry.cleanJerk2Ok };
  return { weight: entry.cleanJerk3, ok: entry.cleanJerk3Ok };
}

/** Poids réglementaire du prochain essai si non encore saisi (après essai précédent jugé). */
export function inferredAttemptWeight(
  entry: LiveAttemptBars,
  lift: LiveLift,
  attempt: LiveAttemptNumber,
): number | null {
  const bar = attemptBar(entry, lift, attempt);
  if (bar.weight != null) return bar.weight;
  if (attempt === 1) return null;

  const prev = previousAttemptWeight(entry, lift, attempt);
  if (prev.weight == null || !attemptJudged(prev.ok)) return null;

  return computeMinNextWeight({
    barFloorKg: null,
    previousWeight: prev.weight,
    previousOk: prev.ok,
  });
}

export function listLiveAttempts(entry: LiveAttemptBars): LiveAttemptFocus[] {
  const list: LiveAttemptFocus[] = [];
  for (const lift of LIFT_ORDER) {
    for (const attempt of ATTEMPT_ORDER) {
      const bar = attemptBar(entry, lift, attempt);
      const weight = bar.weight ?? inferredAttemptWeight(entry, lift, attempt);
      list.push({
        lift,
        attempt,
        weight,
        ok: bar.ok,
      });
    }
  }
  return list;
}

/** Tous les essais du mouvement sont jugés (Bon, Nul ou forfait). */
export function liftCompleteForAthlete(
  entry: LiveAttemptBars,
  lift: LiveLift,
): boolean {
  for (const attempt of ATTEMPT_ORDER) {
    if (!attemptJudged(attemptBar(entry, lift, attempt).ok)) return false;
  }
  return true;
}

/** L’athlète doit encore monter au plateau sur ce mouvement (essais restants). */
export function athletePendingOnLift(
  entry: LiveAttemptBars,
  lift: LiveLift,
): boolean {
  if (attemptBar(entry, lift, 1).weight == null) return false;
  return !liftCompleteForAthlete(entry, lift);
}

/** @deprecated Préférer athletePendingOnLift. */
export function hasOpenAttemptInLift(
  entry: LiveAttemptBars,
  lift: LiveLift,
): boolean {
  return athletePendingOnLift(entry, lift);
}

/** Prochain essai : barre connue (déclarée ou déduite) et pas encore jugé. */
export function nextLiveAttempt(entry: LiveAttemptBars): LiveAttemptFocus | null {
  for (const lift of LIFT_ORDER) {
    for (const attempt of ATTEMPT_ORDER) {
      const bar = attemptBar(entry, lift, attempt);
      if (attemptJudged(bar.ok)) continue;

      const weight = bar.weight ?? inferredAttemptWeight(entry, lift, attempt);
      if (weight == null) {
        if (attempt === 1) continue;
        break;
      }
      return { lift, attempt, weight, ok: bar.ok };
    }
  }
  return null;
}