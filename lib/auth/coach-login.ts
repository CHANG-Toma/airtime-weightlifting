import { Role } from "@prisma/client";
import { verifyPassword } from "@/lib/auth/password";

export const GENERIC_LOGIN_ERROR = "Identifiants incorrects.";

export type CoachLoginUser = {
  id: string;
  role: Role;
  passwordHash: string | null;
};

/** Vérifie email + mot de passe coach (message d'erreur toujours générique côté UI). */
export async function verifyCoachLogin(
  password: string,
  user: CoachLoginUser | null,
): Promise<boolean> {
  if (!user || user.role !== Role.COACH || !user.passwordHash) {
    return false;
  }
  return verifyPassword(password, user.passwordHash);
}

export function normalizeLoginEmail(raw: string): string {
  return raw.trim().toLowerCase();
}