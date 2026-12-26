"use server";

import { Role } from "@prisma/client";
import { z } from "zod";
import { createActivationToken } from "@/lib/auth/activation-token";
import { requireAdminSession } from "@/lib/auth/admin";
import { normalizeLoginEmail } from "@/lib/auth/password-login";
import { sendActivationEmail } from "@/lib/email/send-activation";
import { prisma } from "@/lib/db";
import { checkRateLimit, pruneRateLimitBuckets } from "@/lib/security/rate-limit";

const createUserSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254),
  role: z.enum([Role.COACH, Role.ADHERENT]),
});

export type AdminCreateUserState = {
  ok: boolean;
  message: string;
  activationUrl?: string;
};

export async function createUserWithActivation(
  _prev: AdminCreateUserState | null,
  formData: FormData,
): Promise<AdminCreateUserState> {
  const admin = await requireAdminSession();

  pruneRateLimitBuckets();
  const limited = checkRateLimit(`admin-create:${admin.id}`, 30, 60 * 60 * 1000);
  if (!limited.ok) {
    return { ok: false, message: "Trop de créations. Réessaie plus tard." };
  }

  const parsed = createUserSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    role: formData.get("role"),
  });
  if (!parsed.success) {
    return { ok: false, message: "Vérifie le nom, l’email et le rôle." };
  }

  const email = normalizeLoginEmail(parsed.data.email);
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { ok: false, message: "Cet email est déjà utilisé." };
  }

  const activation = createActivationToken();
  const user = await prisma.user.create({
    data: {
      name: parsed.data.name,
      email,
      role: parsed.data.role,
      activationToken: activation.hash,
      activationTokenExpiresAt: activation.expiresAt,
      ...(parsed.data.role === Role.ADHERENT
        ? { profile: { create: {} } }
        : {}),
    },
  });

  const sent = await sendActivationEmail({
    to: user.email,
    name: user.name,
    rawToken: activation.raw,
  });
  if (!sent.ok) {
    await prisma.user.delete({ where: { id: user.id } });
    return { ok: false, message: sent.message };
  }

  if (sent.mode === "dev" && process.env.NODE_ENV !== "production") {
    return {
      ok: true,
      message: "Compte créé. Lien d’activation (SMTP non configuré) :",
      activationUrl: sent.activationUrl,
    };
  }

  return { ok: true, message: "Compte créé. Email d’activation envoyé." };
}