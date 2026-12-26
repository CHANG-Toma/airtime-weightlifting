/** Chrono essai — process club (docs/process.md §5 / §8). */
export const ATTEMPT_SECONDS = 60;
/** Essai consécutif après un manqué (même athlète). */
export const SUCCESSIVE_ATTEMPT_SECONDS = 90;
/** Signal d’avertissement IWF / process : 30 s restantes. */
export const WARNING_AT_SECONDS = 30;

export function attemptClockDuration(options: {
  sameAthleteConsecutiveAfterMiss: boolean;
}): number {
  return options.sameAthleteConsecutiveAfterMiss
    ? SUCCESSIVE_ATTEMPT_SECONDS
    : ATTEMPT_SECONDS;
}
