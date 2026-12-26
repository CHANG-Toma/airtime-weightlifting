import { describe, expect, it } from "vitest";
import { createInviteToken, hashInviteToken } from "@/lib/auth/invite-token";

describe("invite-token", () => {
  it("creates a raw token and matching hash", () => {
    const invite = createInviteToken();
    expect(invite.raw.length).toBeGreaterThan(20);
    expect(hashInviteToken(invite.raw)).toBe(invite.hash);
    expect(invite.expiresAt.getTime()).toBeGreaterThan(Date.now());
  });

  it("does not accept a different token for the same hash", () => {
    const invite = createInviteToken();
    expect(hashInviteToken(`${invite.raw}x`)).not.toBe(invite.hash);
  });
});
