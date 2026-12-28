"use server";

import { Role } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { createActivationToken } from "@/lib/auth/activation-token";
import { requireAdminSession } from "@/lib/auth/admin";
import { issueUserActivation } from "@/lib/auth/issue-activation";
import { normalizeLoginEmail } from "@/lib/auth/password-login";
import { sendActivationEmail } from "@/lib/email/send-activation";
import { prisma } from "@/lib/db";
import { writeAuditLog } from "@/lib/security/audit";
import { checkRateLimit, pruneRateLimitBuckets } from "@/lib/security/rate-limit";
import { parseAdminCreateUserForm } from "@/lib/validation/admin-users";

export type AdminCreateUserState = {
  ok: boolean;
  message: string;
  activationUrl?: string;
};

export type AdminResendState = {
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

  const parsed = parseAdminCreateUserForm(formData);
  if (!parsed.ok) {
    return { ok: false, message: parsed.message };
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

  await writeAuditLog({
    actorId: admin.id,
    action: "admin.user.create",
    entityType: "User",
    entityId: user.id,
    meta: { role: user.role, mode: sent.mode },
  });

  revalidatePath("/dashboard/coach/comptes");
  revalidatePath("/dashboard/admin");

  if (sent.mode === "dev" && process.env.NODE_ENV !== "production") {
    return {
      ok: true,
      message: "Compte créé. Lien d’activation (SMTP non configuré) :",
      activationUrl: sent.activationUrl,
    };
  }

  return { ok: true, message: "Compte créé. Email d’activation envoyé." };
}

export async function resendUserActivation(
  _prev: AdminResendState | null,
  formData: FormData,
): Promise<AdminResendState> {
  const admin = await requireAdminSession();

  const userId = String(formData.get("userId") ?? "").trim();
  if (!userId) {
    return { ok: false, message: "Compte introuvable." };
  }

  pruneRateLimitBuckets();
  const limited = checkRateLimit(`admin-resend:${admin.id}`, 30, 60 * 60 * 1000);
  if (!limited.ok) {
    return { ok: false, message: "Trop d’envois. Réessaie plus tard." };
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, name: true, role: true, passwordHash: true },
  });
  if (!user) {
    return { ok: false, message: "Compte introuvable." };
  }

  const sent = await issueUserActivation({
    id: user.id,
    email: user.email,
    name: user.name,
  });
  if (!sent.ok) {
    return { ok: false, message: sent.message };
  }

  await writeAuditLog({
    actorId: admin.id,
    action: user.passwordHash ? "admin.activation.reset" : "admin.activation.send",
    entityType: "User",
    entityId: user.id,
    meta: { mode: sent.mode },
  });

  revalidatePath("/dashboard/coach/comptes");
  revalidatePath("/dashboard/admin");

  if (sent.mode === "dev" && process.env.NODE_ENV !== "production") {
    return {
      ok: true,
      message: "Lien d’activation (SMTP non configuré) :",
      activationUrl: sent.activationUrl,
    };
  }

  return { ok: true, message: "Email d’activation envoyé." };
}
