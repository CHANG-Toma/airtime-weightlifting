import { Role } from "@prisma/client";
import { z } from "zod";

/** Rôles qu’un admin connecté peut créer depuis l’espace administration. */
export const ADMIN_CREATABLE_ROLES = [Role.ADMIN, Role.COACH, Role.ADHERENT] as const;

export const adminCreateUserSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254),
  role: z.enum(ADMIN_CREATABLE_ROLES),
});

export type AdminCreateUserInput = z.infer<typeof adminCreateUserSchema>;

const INVALID_FIELDS_MESSAGE = "Vérifie le nom, l’email et le rôle.";

export function parseAdminCreateUserForm(
  formData: FormData,
):
  | { ok: true; data: AdminCreateUserInput }
  | { ok: false; message: string } {
  const parsed = adminCreateUserSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    role: formData.get("role"),
  });
  if (!parsed.success) {
    return { ok: false, message: INVALID_FIELDS_MESSAGE };
  }
  return { ok: true, data: parsed.data };
}

/** Vérifie qu’un rôle est autorisé à la création par un admin (contrôle serveur réutilisable). */
export function isAdminCreatableRole(
  role: string,
): role is (typeof ADMIN_CREATABLE_ROLES)[number] {
  return (ADMIN_CREATABLE_ROLES as readonly string[]).includes(role);
}