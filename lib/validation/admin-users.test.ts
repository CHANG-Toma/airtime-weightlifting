import { Role } from "@prisma/client";
import { describe, expect, it } from "vitest";
import {
  adminCreateUserSchema,
  isAdminCreatableRole,
  parseAdminCreateUserForm,
} from "@/lib/validation/admin-users";

describe("adminCreateUserSchema", () => {
  it("accepte les rôles admin, coach et adhérent", () => {
    for (const role of [Role.ADMIN, Role.COACH, Role.ADHERENT] as const) {
      const result = adminCreateUserSchema.safeParse({
        name: "Jean Dupont",
        email: "jean@club.fr",
        role,
      });
      expect(result.success).toBe(true);
    }
  });

  it("refuse un rôle inconnu", () => {
    const result = adminCreateUserSchema.safeParse({
      name: "Jean Dupont",
      email: "jean@club.fr",
      role: "SUPERUSER",
    });
    expect(result.success).toBe(false);
  });

  it("refuse un email invalide", () => {
    const result = adminCreateUserSchema.safeParse({
      name: "Jean Dupont",
      email: "pas-un-email",
      role: Role.COACH,
    });
    expect(result.success).toBe(false);
  });
});

describe("parseAdminCreateUserForm", () => {
  it("parse un formulaire admin valide", () => {
    const formData = new FormData();
    formData.set("name", "Toma Admin");
    formData.set("email", "nouveau@club.fr");
    formData.set("role", Role.ADMIN);

    const parsed = parseAdminCreateUserForm(formData);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.data.role).toBe(Role.ADMIN);
      expect(parsed.data.email).toBe("nouveau@club.fr");
    }
  });

  it("renvoie un message en français si les champs sont invalides", () => {
    const formData = new FormData();
    formData.set("name", "A");
    formData.set("email", "x");
    formData.set("role", Role.ADMIN);

    const parsed = parseAdminCreateUserForm(formData);
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) {
      expect(parsed.message).toContain("Vérifie");
    }
  });
});

describe("isAdminCreatableRole", () => {
  it("autorise uniquement les rôles gérés par l’administration", () => {
    expect(isAdminCreatableRole(Role.ADMIN)).toBe(true);
    expect(isAdminCreatableRole(Role.COACH)).toBe(true);
    expect(isAdminCreatableRole(Role.ADHERENT)).toBe(true);
    expect(isAdminCreatableRole("VISITOR")).toBe(false);
  });
});