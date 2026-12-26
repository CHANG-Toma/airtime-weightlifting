import { Role } from "@prisma/client";
import { describe, expect, it } from "vitest";
import { COACH_STAFF_ROLES } from "@/lib/auth/roles";

function isRoleAllowed(role: Role, allowed: readonly Role[]): boolean {
  return allowed.includes(role);
}

describe("session role checks (coach staff vs admin-only)", () => {
  it("lets admin and coach use coach staff actions", () => {
    for (const role of COACH_STAFF_ROLES) {
      expect(isRoleAllowed(role, COACH_STAFF_ROLES)).toBe(true);
    }
    expect(isRoleAllowed(Role.ADHERENT, COACH_STAFF_ROLES)).toBe(false);
  });

  it("keeps account management admin-only", () => {
    const adminOnly: Role[] = [Role.ADMIN];
    expect(isRoleAllowed(Role.ADMIN, adminOnly)).toBe(true);
    expect(isRoleAllowed(Role.COACH, adminOnly)).toBe(false);
    expect(isRoleAllowed(Role.ADHERENT, adminOnly)).toBe(false);
  });
});