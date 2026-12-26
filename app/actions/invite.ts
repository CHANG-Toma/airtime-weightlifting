"use server";

import { revalidatePath } from "next/cache";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { hashInviteToken } from "@/lib/auth/invite-token";
import { issueUserActivation } from "@/lib/auth/issue-activation";
import { dashboardPathForRole } from "@/lib/auth/password-login";
import { hashPassword } from "@/lib/auth/password";
import { COACH_STAFF_ROLES } from "@/lib/auth/roles";
import { requireSession, setDemoSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { writeAuditLog } from "@/lib/security/audit";
import { checkRateLimit, pruneRateLimitBuckets } from "@/lib/security/rate-limit";
import { newPasswordSchema } from "@/lib/validation/password";

export type InviteActionState = {
  ok: boolean;
  message: string;
  /** Présent en local si SMTP n'est pas configuré. */
  inviteUrl?: string;
};

export type AcceptInviteState = {
  ok: boolean;
  message: string;
};

async function requireCoach() {
  try {
    return await requireSession([...COACH_STAFF_ROLES]);
  } catch {
    redirect("/mon-espace");
  }
}

export async function sendAthleteInvite(
  _prev: InviteActionState | null,
  formData: FormData,
): Promise<InviteActionState> {
  const coach = await requireCoach();

  const userId = String(formData.get("userId") ?? "");
  if (!userId) {
    return { ok: false, message: "Adhérent introuvable." };
  }

  pruneRateLimitBuckets();
  const limited = checkRateLimit(`invite-send:${coach.id}`, 20, 60 * 60 * 1000);
  if (!limited.ok) {
    return { ok: false, message: "Trop d’invitations. Réessaie plus tard." };
  }

  const athlete = await prisma.user.findFirst({
    where: { id: userId, role: Role.ADHERENT },
    select: {
      id: true,
      email: true,
      name: true,
      passwordHash: true,
    },
  });
  if (!athlete) {
    return { ok: false, message: "Adhérent introuvable." };
  }

  const sent = await issueUserActivation({
    id: athlete.id,
    email: athlete.email,
    name: athlete.name,
  });

  if (!sent.ok) {
    return { ok: false, message: sent.message };
  }

  await writeAuditLog({
    actorId: coach.id,
    action: athlete.passwordHash ? "activation.reset" : "activation.send",
    entityType: "User",
    entityId: athlete.id,
    meta: { mode: sent.mode },
  });

  revalidatePath(`/dashboard/coach/adherents/${athlete.id}`);
  revalidatePath("/dashboard/coach/adherents");

  if (sent.mode === "dev" && process.env.NODE_ENV !== "production") {
    return {
      ok: true,
      message: "Lien prêt (email non configuré en local).",
      inviteUrl: sent.activationUrl,
    };
  }

  return {
    ok: true,
    message: athlete.passwordHash
      ? "Lien de réinitialisation envoyé."
      : "Email d’activation envoyé.",
  };
}

/** Vérifie le token d'invitation historique sans le consommer (page GET). */
export async function peekAthleteInvite(rawToken: string): Promise<{
  valid: boolean;
}> {
  await connection();
  const token = rawToken.trim();
  if (!token || token.length > 128) return { valid: false };

  const hash = hashInviteToken(token);
  const athlete = await prisma.user.findFirst({
    where: {
      inviteToken: hash,
      role: Role.ADHERENT,
      inviteTokenExpiresAt: { gt: new Date() },
    },
    select: { id: true },
  });

  return { valid: Boolean(athlete) };
}

/** Définit le mot de passe via un ancien lien d'invitation. */
export async function acceptAthleteInvite(
  _prev: AcceptInviteState | null,
  formData: FormData,
): Promise<AcceptInviteState> {
  const token = String(formData.get("token") ?? "").trim();
  if (!token || token.length > 128) {
    return { ok: false, message: "Lien invalide ou expiré." };
  }

  pruneRateLimitBuckets();
  const limited = checkRateLimit(`invite-accept:${token.slice(0, 16)}`, 10, 60_000);
  if (!limited.ok) {
    return { ok: false, message: "Trop de tentatives. Réessaie dans un instant." };
  }

  const parsed = newPasswordSchema.safeParse({
    password: formData.get("password"),
    passwordConfirm: formData.get("passwordConfirm"),
  });
  if (!parsed.success) {
    const issue = parsed.error.issues[0]?.message;
    return { ok: false, message: issue ?? "Mot de passe invalide." };
  }

  const hash = hashInviteToken(token);
  const athlete = await prisma.user.findFirst({
    where: {
      inviteToken: hash,
      role: Role.ADHERENT,
      inviteTokenExpiresAt: { gt: new Date() },
    },
    select: { id: true, role: true },
  });

  if (!athlete) {
    return { ok: false, message: "Lien invalide ou expiré." };
  }

  const passwordHash = await hashPassword(parsed.data.password);
  await prisma.user.update({
    where: { id: athlete.id },
    data: {
      passwordHash,
      inviteToken: null,
      inviteTokenExpiresAt: null,
      activationToken: null,
      activationTokenExpiresAt: null,
      firstLoginAt: new Date(),
    },
  });

  await writeAuditLog({
    actorId: athlete.id,
    action: "invite.accept",
    entityType: "User",
    entityId: athlete.id,
  });

  await setDemoSession(athlete.id);
  redirect(dashboardPathForRole(athlete.role));
}
