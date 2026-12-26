import { describe, expect, it } from "vitest";
import {
  buildJudgeSeatUrls,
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

  it("builds three absolute signed urls", () => {
    const env = {
      NODE_ENV: "test",
      SESSION_SECRET: secret,
    } as NodeJS.ProcessEnv;
    const urls = buildJudgeSeatUrls("comp_abc", "https://haltero.club.example", {
      env,
    });
    expect(urls).toHaveLength(3);
    for (const { seat, url } of urls ?? []) {
      expect(url).toMatch(
        new RegExp(
          `^https://haltero\\.club\\.example/juge/comp_abc\\?seat=${seat}&t=`,
        ),
      );
      const token = new URL(url).searchParams.get("t");
      expect(verifyJudgeSeatToken(token ?? "", secret)?.judgeIndex).toBe(seat);
    }
  });

  it("returns null when secret is missing", () => {
    expect(
      buildJudgeSeatUrls("comp_abc", "https://example.com", {
        env: { NODE_ENV: "production" } as NodeJS.ProcessEnv,
      }),
    ).toBeNull();
  });

  it("builds one url when judgeCount is 1", () => {
    const env = {
      NODE_ENV: "test",
      SESSION_SECRET: secret,
    } as NodeJS.ProcessEnv;
    const urls = buildJudgeSeatUrls("comp_abc", "https://example.com", {
      env,
      judgeCount: 1,
    });
    expect(urls).toHaveLength(1);
    expect(urls?.map((item) => item.seat)).toEqual([1]);
  });

  it("builds two urls when judgeCount is 2", () => {
    const env = {
      NODE_ENV: "test",
      SESSION_SECRET: secret,
    } as NodeJS.ProcessEnv;
    const urls = buildJudgeSeatUrls("comp_abc", "https://example.com", {
      env,
      judgeCount: 2,
    });
    expect(urls).toHaveLength(2);
    expect(urls?.map((item) => item.seat)).toEqual([1, 2]);
  });
});
