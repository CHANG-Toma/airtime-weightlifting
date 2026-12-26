import { z } from "zod";

export const newPasswordSchema = z
  .object({
    password: z.string().min(12).max(256),
    passwordConfirm: z.string().min(12).max(256),
  })
  .refine((data) => data.password === data.passwordConfirm, {
    message: "Les mots de passe ne correspondent pas.",
    path: ["passwordConfirm"],
  });
