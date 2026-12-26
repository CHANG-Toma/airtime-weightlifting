/** Chrono essai standard (IWF TCRR 6.6.7). */
export const ATTEMPT_SECONDS = 60;
/** Deux essais d’affilée du même athlète sans passage intermédiaire. */
export const SUCCESSIVE_ATTEMPT_SECONDS = 120;
/** Signal d’avertissement IWF / process : 30 s restantes. */
export const WARNING_AT_SECONDS = 30;

export function attemptClockDuration(options: {
  sameAthleteBackToBack?: boolean;
  /** @deprecated Préférer sameAthleteBackToBack (chrono IWF unique). */
  sameAthleteConsecutiveAfterMiss?: boolean;
}): number {
  if (options.sameAthleteBackToBack === true) return SUCCESSIVE_ATTEMPT_SECONDS;
  if (options.sameAthleteConsecutiveAfterMiss === true) {
    return SUCCESSIVE_ATTEMPT_SECONDS;
  }
  return ATTEMPT_SECONDS;
}
