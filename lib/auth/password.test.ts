import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "@/lib/auth/password";

describe("password", () => {
  it("hashes and verifies a phrase", async () => {
    const phrase = randomUUID();
    const stored = await hashPassword(phrase);
    expect(stored.startsWith("scrypt$")).toBe(true);
    expect(await verifyPassword(phrase, stored)).toBe(true);
    expect(await verifyPassword(`${phrase}x`, stored)).toBe(false);
  });

  it("rejects malformed stored values", async () => {
    const phrase = randomUUID();
    expect(await verifyPassword(phrase, "invalid$format")).toBe(false);
    expect(await verifyPassword(phrase, "scrypt$1$2")).toBe(false);
  });
});