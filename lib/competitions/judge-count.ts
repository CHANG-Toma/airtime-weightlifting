export type JudgeCount = 1 | 2 | 3;

export function isJudgeCount(value: number): value is JudgeCount {
  return value === 1 || value === 2 || value === 3;
}

export function normalizeJudgeCount(
  value: number | null | undefined,
): JudgeCount {
  if (typeof value === "number" && isJudgeCount(value)) return value;
  return 3;
}

export function parseJudgeCount(raw: number): JudgeCount | null {
  return isJudgeCount(raw) ? raw : null;
}

export function judgeSlots(count: JudgeCount): readonly (1 | 2 | 3)[] {
  if (count === 1) return [1];
  if (count === 2) return [1, 2];
  return [1, 2, 3];
}

export function isJudgeSeatActive(
  seat: number,
  judgeCount: JudgeCount,
): seat is 1 | 2 | 3 {
  return judgeSlots(judgeCount).includes(seat as 1 | 2 | 3);
}

export function inactiveJudgeSeatMessage(judgeCount: JudgeCount): string {
  if (judgeCount === 1) {
    return "Cette séance est en mode 1 juge. Seul le siège 1 est actif.";
  }
  if (judgeCount === 2) {
    return "Cette séance est en mode 2 juges. Seuls les sièges 1 et 2 sont actifs.";
  }
  return "Siège juge invalide.";
}