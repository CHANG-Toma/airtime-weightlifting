import { describe, expect, it } from "vitest";
import {
  createActivationToken,
  hashActivationToken,
} from "@/lib/auth/activation-token";

describe("activation-token", () => {
  it("creates a hashed token with expiry", () => {
    const token = createActivationToken();
    expect(token.raw.length).toBeGreaterThan(20);
    expect(hashActivationToken(token.raw)).toBe(token.hash);
    expect(token.expiresAt.getTime()).toBeGreaterThan(Date.now());
  });

  it("rejects tampered tokens", () => {
    const token = createActivationToken();
    expect(hashActivationToken(`${token.raw}x`)).not.toBe(token.hash);
  });
});