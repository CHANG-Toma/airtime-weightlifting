import { randomUUID } from "node:crypto";
import { Role } from "@prisma/client";
import { describe, expect, it } from "vitest";
import { hashPassword } from "@/lib/auth/password";
import {
  normalizeLoginEmail,
  verifyCoachLogin,
} from "@/lib/auth/coach-login";
import { isDemoLoginEnabled } from "@/lib/auth/demo";

describe("coach-login", () => {
  it("normalizes email", () => {
    expect(normalizeLoginEmail("  Coach@Club.FR ")).toBe("coach@club.fr");
  });

  it("accepts valid coach credentials", async () => {
    const phrase = randomUUID();
    const storedHash = await hashPassword(phrase);
    const ok = await verifyCoachLogin(phrase, {
      id: "c1",
      role: Role.COACH,
      passwordHash: storedHash,
    });
    expect(ok).toBe(true);
  });

  it("rejects invalid coach access", async () => {
    const phrase = randomUUID();
    const storedHash = await hashPassword(phrase);
    expect(
      await verifyCoachLogin(`${phrase}x`, {
        id: "c1",
        role: Role.COACH,
        passwordHash: storedHash,
      }),
    ).toBe(false);
    expect(
      await verifyCoachLogin(phrase, {
        id: "a1",
        role: Role.ADHERENT,
        passwordHash: storedHash,
      }),
    ).toBe(false);
    expect(
      await verifyCoachLogin(phrase, {
        id: "c1",
        role: Role.COACH,
        passwordHash: null,
      }),
    ).toBe(false);
    expect(await verifyCoachLogin(`${phrase}x`, null)).toBe(false);
  });
});

describe("demo login in production", () => {
  it("stays disabled so only coach login / invite paths apply", () => {
    expect(isDemoLoginEnabled({ NODE_ENV: "production" } as NodeJS.ProcessEnv)).toBe(
      false,
    );
  });
});