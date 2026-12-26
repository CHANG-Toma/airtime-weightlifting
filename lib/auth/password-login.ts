import { Role } from "@prisma/client";
import { verifyPassword } from "@/lib/auth/password";

export const GENERIC_LOGIN_ERROR = "Identifiants incorrects.";

export type PasswordLoginUser = {
  id: string;
  role: Role;
  passwordHash: string | null;
};

const PASSWORD_ROLES: Role[] = [Role.ADMIN, Role.COACH, Role.ADHERENT];

export async function verifyPasswordLogin(
  password: string,
  user: PasswordLoginUser | null,
): Promise<boolean> {
  if (!user || !user.passwordHash || !PASSWORD_ROLES.includes(user.role)) {
    return false;
  }
  return verifyPassword(password, user.passwordHash);
}

export function normalizeLoginEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export function dashboardPathForRole(role: Role): string {
  switch (role) {
    case Role.ADMIN:
      return "/dashboard/coach";
    case Role.ADHERENT:
      return "/dashboard/adherent";
    case Role.COACH:
      return "/dashboard/coach";
    default:
      return "/mon-espace";
  }
}