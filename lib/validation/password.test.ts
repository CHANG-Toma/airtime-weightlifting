import { describe, expect, it } from "vitest";
import { newPasswordSchema } from "@/lib/validation/password";

describe("newPasswordSchema", () => {
  it("accepte un mot de passe d'au moins 12 caractères confirmé", () => {
    const parsed = newPasswordSchema.safeParse({
      password: "phrase-secrete",
      passwordConfirm: "phrase-secrete",
    });
    expect(parsed.success).toBe(true);
  });

  it("refuse une confirmation différente", () => {
    const parsed = newPasswordSchema.safeParse({
      password: "phrase-secrete",
      passwordConfirm: "autre-phrase-ok",
    });
    expect(parsed.success).toBe(false);
  });
});
