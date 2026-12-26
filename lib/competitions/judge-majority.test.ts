import { describe, expect, it } from "vitest";
import {
  buildJudgeLights,
  resolveJudgeDecision,
} from "@/lib/competitions/judge-majority";
import { judgeSlots } from "@/lib/competitions/judge-count";

describe("resolveJudgeDecision mode 2 juges", () => {
  it("2 blancs → Bon", () => {
    expect(
      resolveJudgeDecision(
        [
          { judgeIndex: 1, success: true },
          { judgeIndex: 2, success: true },
        ],
        2,
      ),
    ).toEqual({ kind: "decided", success: true });
  });

  it("2 rouges → Nul", () => {
    expect(
      resolveJudgeDecision(
        [
          { judgeIndex: 1, success: false },
          { judgeIndex: 2, success: false },
        ],
        2,
      ),
    ).toEqual({ kind: "decided", success: false });
  });

  it("1 blanc + 1 rouge → égalité", () => {
    expect(
      resolveJudgeDecision(
        [
          { judgeIndex: 1, success: true },
          { judgeIndex: 2, success: false },
        ],
        2,
      ),
    ).toEqual({ kind: "tie" });
  });

  it("ignore le vote juge 3 si mode 2", () => {
    expect(
      resolveJudgeDecision(
        [
          { judgeIndex: 1, success: true },
          { judgeIndex: 2, success: false },
          { judgeIndex: 3, success: true },
        ],
        2,
      ),
    ).toEqual({ kind: "tie" });
  });
});

describe("resolveJudgeDecision mode 3 juges", () => {
  it("2 blancs sur 3 → Bon", () => {
    expect(
      resolveJudgeDecision(
        [
          { judgeIndex: 1, success: true },
          { judgeIndex: 2, success: true },
          { judgeIndex: 3, success: false },
        ],
        3,
      ),
    ).toEqual({ kind: "decided", success: true });
  });

  it("attend 3 votes", () => {
    expect(
      resolveJudgeDecision([{ judgeIndex: 1, success: true }], 3),
    ).toEqual({ kind: "pending", votesNeeded: 2 });
  });
});

describe("buildJudgeLights / sièges", () => {
  it("2 voyants en mode 2 juges", () => {
    const lights = buildJudgeLights([], 2);
    expect(lights.map((l) => l.judgeIndex)).toEqual([1, 2]);
  });

  it("3 voyants en mode 3 juges", () => {
    expect(buildJudgeLights([], 3)).toHaveLength(3);
  });

  it("URLs QR : 2 sièges si judgeCount 2", () => {
    expect(judgeSlots(2)).toEqual([1, 2]);
    expect(judgeSlots(3)).toEqual([1, 2, 3]);
  });
});