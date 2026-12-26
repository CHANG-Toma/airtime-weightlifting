import { describe, expect, it } from "vitest";
import {
  resolveSessionSecret,
  signSessionToken,
  verifySessionToken,
} from "@/lib/auth/session-token";

describe("session-token", () => {
  const secret = "test-session-secret-at-least-32chars";

  it("signs and verifies a user id", () => {
    const token = signSessionToken("user_123", secret);
    expect(verifySessionToken(token, secret)).toBe("user_123");
  });

  it("rejects a forged signature", () => {
    const token = signSessionToken("user_123", secret);
    const forged = `${token.slice(0, -4)}xxxx`;
    expect(verifySessionToken(forged, secret)).toBeNull();
  });

  it("rejects an unsigned raw id", () => {
    expect(verifySessionToken("user_123", secret)).toBeNull();
  });

  it("requires SESSION_SECRET in production", () => {
    expect(
      resolveSessionSecret({ NODE_ENV: "production" } as NodeJS.ProcessEnv),
    ).toBeNull();
    expect(
      resolveSessionSecret({
        NODE_ENV: "production",
        SESSION_SECRET: secret,
      } as NodeJS.ProcessEnv),
    ).toBe(secret);
  });

  it("falls back in development without SESSION_SECRET", () => {
    const resolved = resolveSessionSecret({
      NODE_ENV: "development",
    } as NodeJS.ProcessEnv);
    expect(resolved).toBeTruthy();
    expect(resolved!.length).toBeGreaterThanOrEqual(32);
  });
});
