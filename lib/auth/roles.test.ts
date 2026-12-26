import { Role } from "@prisma/client";
import { describe, expect, it } from "vitest";
import {
  COACH_STAFF_ROLES,
  hasCoachStaffAccess,
  isAdminRole,
} from "@/lib/auth/roles";

describe("coach staff roles", () => {
  it("includes coach and admin only", () => {
    expect(COACH_STAFF_ROLES).toEqual([Role.COACH, Role.ADMIN]);
  });

  it("grants coach dashboard access to coach and admin", () => {
    expect(hasCoachStaffAccess(Role.COACH)).toBe(true);
    expect(hasCoachStaffAccess(Role.ADMIN)).toBe(true);
    expect(hasCoachStaffAccess(Role.ADHERENT)).toBe(false);
  });

  it("identifies admin-only role", () => {
    expect(isAdminRole(Role.ADMIN)).toBe(true);
    expect(isAdminRole(Role.COACH)).toBe(false);
    expect(isAdminRole(Role.ADHERENT)).toBe(false);
  });
});