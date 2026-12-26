import { Role } from "@prisma/client";

/** Pages, actions et données réservées au pupitre coach (admin inclus). */
export const COACH_STAFF_ROLES: readonly Role[] = [Role.COACH, Role.ADMIN] as const;

export function hasCoachStaffAccess(role: Role): boolean {
  return (COACH_STAFF_ROLES as readonly Role[]).includes(role);
}

export function isAdminRole(role: Role): boolean {
  return role === Role.ADMIN;
}