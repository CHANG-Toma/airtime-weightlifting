import { describe, expect, it } from "vitest";
import {
  isJudgeCount,
  isJudgeSeatActive,
  judgeSlots,
  normalizeJudgeCount,
  parseJudgeCount,
} from "@/lib/competitions/judge-count";

describe("judge-count", () => {
  it("parseJudgeCount accepte 1, 2 et 3", () => {
    expect(parseJudgeCount(1)).toBe(1);
    expect(parseJudgeCount(2)).toBe(2);
    expect(parseJudgeCount(3)).toBe(3);
    expect(parseJudgeCount(0)).toBeNull();
    expect(parseJudgeCount(4)).toBeNull();
  });

  it("normalizeJudgeCount défaut à 3 si invalide", () => {
    expect(normalizeJudgeCount(1)).toBe(1);
    expect(normalizeJudgeCount(null)).toBe(3);
    expect(normalizeJudgeCount(99)).toBe(3);
  });

  it("isJudgeCount", () => {
    expect(isJudgeCount(1)).toBe(true);
    expect(isJudgeCount(5)).toBe(false);
  });

  it("judgeSlots selon le mode", () => {
    expect(judgeSlots(1)).toEqual([1]);
    expect(judgeSlots(2)).toEqual([1, 2]);
    expect(judgeSlots(3)).toEqual([1, 2, 3]);
  });

  it("isJudgeSeatActive filtre les sièges", () => {
    expect(isJudgeSeatActive(1, 1)).toBe(true);
    expect(isJudgeSeatActive(2, 1)).toBe(false);
    expect(isJudgeSeatActive(3, 1)).toBe(false);
    expect(isJudgeSeatActive(2, 2)).toBe(true);
    expect(isJudgeSeatActive(3, 2)).toBe(false);
    expect(isJudgeSeatActive(3, 3)).toBe(true);
  });
});