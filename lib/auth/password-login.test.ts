import { randomUUID } from "node:crypto";
import { Role } from "@prisma/client";
import { describe, expect, it } from "vitest";
import { hashPassword } from "@/lib/auth/password";
import {
  dashboardPathForRole,
  normalizeLoginEmail,
  verifyPasswordLogin,
} from "@/lib/auth/password-login";
import { isDemoLoginEnabled } from "@/lib/auth/demo";

describe("password-login", () => {
  it("normalizes email", () => {
    expect(normalizeLoginEmail("  Admin@Club.FR ")).toBe("admin@club.fr");
  });

  it("accepts admin, coach and adherent with password", async () => {
    const phrase = randomUUID();
    const passwordHash = await hashPassword(phrase);
    for (const role of [Role.ADMIN, Role.COACH, Role.ADHERENT] as const) {
      const ok = await verifyPasswordLogin(phrase, {
        id: "u1",
        role,
        passwordHash,
      });
      expect(ok).toBe(true);
    }
  });

  it("rejects missing hash or wrong password", async () => {
    const phrase = randomUUID();
    const passwordHash = await hashPassword(phrase);
    expect(
      await verifyPasswordLogin(`${phrase}x`, {
        id: "u1",
        role: Role.COACH,
        passwordHash,
      }),
    ).toBe(false);
    expect(
      await verifyPasswordLogin(phrase, {
        id: "u1",
        role: Role.COACH,
        passwordHash: null,
      }),
    ).toBe(false);
    expect(await verifyPasswordLogin(phrase, null)).toBe(false);
  });

  it("maps roles to dashboard paths", () => {
    expect(dashboardPathForRole(Role.ADMIN)).toBe("/dashboard/coach");
    expect(dashboardPathForRole(Role.COACH)).toBe("/dashboard/coach");
    expect(dashboardPathForRole(Role.ADHERENT)).toBe("/dashboard/adherent");
  });
});

describe("demo login in production", () => {
  it("stays disabled", () => {
    expect(
      isDemoLoginEnabled({ NODE_ENV: "production" } as NodeJS.ProcessEnv),
    ).toBe(false);
  });
});