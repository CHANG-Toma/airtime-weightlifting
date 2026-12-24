"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { hashActivationToken } from "@/lib/auth/activation-token";
import { dashboardPathForRole } from "@/lib/auth/password-login";
import { hashPassword } from "@/lib/auth/password";
import { setDemoSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { checkRateLimit, pruneRateLimitBuckets } from "@/lib/security/rate-limit";

const activationSchema = z
  .object({
    password: z.string().min(12).max(256),
    passwordConfirm: z.string().min(12).max(256),
  })
  .refine((data) => data.password === data.passwordConfirm, {
    message: "Les mots de passe ne correspondent pas.",
    path: ["passwordConfirm"],
  });

export type ActivationState = {
  ok: boolean;
  message: string;
};

export async function peekActivation(rawToken: string): Promise<{ valid: boolean }> {
  const token = rawToken.trim();
  if (!token || token.length > 128) return { valid: false };

  const hash = hashActivationToken(token);
  const user = await prisma.user.findFirst({
    where: {
      activationToken: hash,
      activationTokenExpiresAt: { gt: new Date() },
    },
    select: { id: true },
  });
  return { valid: Boolean(user) };
}

export async function activateAccountWithPassword(
  _prev: ActivationState | null,
  formData: FormData,
): Promise<ActivationState> {
  const token = String(formData.get("token") ?? "").trim();
  if (!token || token.length > 128) {
    return { ok: false, message: "Lien invalide ou expiré." };
  }

  pruneRateLimitBuckets();
  const limited = checkRateLimit(
    `activation:${token.slice(0, 16)}`,
    10,
    60_000,
  );
  if (!limited.ok) {
    return { ok: false, message: "Trop de tentatives. Réessaie dans un instant." };
  }

  const parsed = activationSchema.safeParse({
    password: formData.get("password"),
    passwordConfirm: formData.get("passwordConfirm"),
  });
  if (!parsed.success) {
    const issue = parsed.error.issues[0]?.message;
    return { ok: false, message: issue ?? "Mot de passe invalide." };
  }

  const hash = hashActivationToken(token);
  const user = await prisma.user.findFirst({
    where: {
      activationToken: hash,
      activationTokenExpiresAt: { gt: new Date() },
    },
    select: { id: true, role: true },
  });

  if (!user) {
    return { ok: false, message: "Lien invalide ou expiré." };
  }

  const passwordHash = await hashPassword(parsed.data.password);
  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordHash,
      activationToken: null,
      activationTokenExpiresAt: null,
      firstLoginAt: new Date(),
    },
  });

  await setDemoSession(user.id);
  revalidatePath("/mon-espace");
  redirect(dashboardPathForRole(user.role));
}