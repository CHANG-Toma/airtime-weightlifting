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

export function listLiveAttempts(entry: LiveAttemptBars): LiveAttemptFocus[] {
  const list: LiveAttemptFocus[] = [];
  for (const lift of LIFT_ORDER) {
    for (const attempt of ATTEMPT_ORDER) {
      const bar = attemptBar(entry, lift, attempt);
      list.push({
        lift,
        attempt,
        weight: bar.weight,
        ok: bar.ok,
      });
    }
  }
  return list;
}

/** Prochain essai à juger (barre annoncée, pas encore Bon/Nul). */
/** L’athlète a encore un essai déclaré (poids) en attente de jugement sur ce mouvement. */
export function hasOpenAttemptInLift(
  entry: LiveAttemptBars,
  lift: LiveLift,
): boolean {
  for (const attempt of ATTEMPT_ORDER) {
    const bar = attemptBar(entry, lift, attempt);
    if (bar.weight != null && bar.ok == null) return true;
  }
  return false;
}

export function nextLiveAttempt(entry: LiveAttemptBars): LiveAttemptFocus | null {
  const attempts = listLiveAttempts(entry);
  return (
    attempts.find((a) => a.weight != null && a.ok == null) ??
    attempts.find((a) => a.weight == null) ??
    null
  );
}
