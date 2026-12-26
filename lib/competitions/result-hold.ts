/** Temps d’affichage du résultat (voyants + Bon/Nul) avant de libérer le plateau. */
export const RESULT_HOLD_SECONDS = 12;

export type ResultHoldSnapshot = {
  until: Date;
  lift: "snatch" | "cleanJerk";
  attempt: 1 | 2 | 3;
  success: boolean;
  weight: number;
};

export function isResultHoldActive(
  until: Date | string | null | undefined,
  now: Date = new Date(),
): boolean {
  if (!until) return false;
  const end = typeof until === "string" ? new Date(until) : until;
  return end.getTime() > now.getTime();
}

export function resultHoldEndsAt(now: Date = new Date()): Date {
  return new Date(now.getTime() + RESULT_HOLD_SECONDS * 1000);
}
