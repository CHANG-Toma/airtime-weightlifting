import { describe, expect, it } from "vitest";
import {
  signJudgeSeatToken,
  verifyJudgeSeatToken,
} from "@/lib/auth/judge-token";

describe("judge-token", () => {
  const secret = "test-session-secret-at-least-32chars";

  it("signs and verifies a seat", () => {
    const token = signJudgeSeatToken("comp_abc", 2, secret);
    expect(verifyJudgeSeatToken(token, secret)).toEqual({
      competitionId: "comp_abc",
      judgeIndex: 2,
    });
  });

  it("rejects a forged signature", () => {
    const token = signJudgeSeatToken("comp_abc", 1, secret);
    const forged = `${token.slice(0, -4)}xxxx`;
    expect(verifyJudgeSeatToken(forged, secret)).toBeNull();
  });

  it("rejects seat mismatch payload", () => {
    const token = signJudgeSeatToken("comp_abc", 1, secret);
    const parts = token.split(".");
    parts[parts.length - 2] = "3";
    expect(verifyJudgeSeatToken(parts.join("."), secret)).toBeNull();
  });
});
