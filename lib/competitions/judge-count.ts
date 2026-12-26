export type JudgeCount = 2 | 3;

export function normalizeJudgeCount(
  value: number | null | undefined,
): JudgeCount {
  return value === 2 ? 2 : 3;
}

export function judgeSlots(count: JudgeCount): readonly (1 | 2 | 3)[] {
  return count === 2 ? [1, 2] : [1, 2, 3];
}

export function isJudgeSeatActive(
  seat: number,
  judgeCount: JudgeCount,
): seat is 1 | 2 | 3 {
  return seat === 1 || seat === 2 || (seat === 3 && judgeCount === 3);
}