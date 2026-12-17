"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { createInviteToken, hashInviteToken } from "@/lib/auth/invite-token";
import { requireSession, setDemoSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { buildInviteUrl, sendInviteEmail } from "@/lib/email/send-invite";
import { writeAuditLog } from "@/lib/security/audit";
import { checkRateLimit, pruneRateLimitBuckets } from "@/lib/security/rate-limit";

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
    return await requireSession([Role.COACH]);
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
      firstLoginAt: true,
    },
  });
  if (!athlete) {
    return { ok: false, message: "Adhérent introuvable." };
  }
  if (athlete.firstLoginAt) {
    return { ok: false, message: "Cet adhérent a déjà activé son accès." };
  }

  const invite = createInviteToken();
  await prisma.user.update({
    where: { id: athlete.id },
    data: {
      inviteToken: invite.hash,
      inviteTokenExpiresAt: invite.expiresAt,
      inviteSentAt: new Date(),
    },
  });

  const inviteUrl = buildInviteUrl(invite.raw);
  const sent = await sendInviteEmail({
    to: athlete.email,
    athleteName: athlete.name,
    inviteUrl,
  });

  if (!sent.ok) {
    return { ok: false, message: sent.message };
  }

  await writeAuditLog({
    actorId: coach.id,
    action: "invite.send",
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
      inviteUrl: sent.inviteUrl,
    };
  }

  return { ok: true, message: "Invitation envoyée." };
}

/** Vérifie le token sans le consommer (page GET). */
export async function peekAthleteInvite(rawToken: string): Promise<{
  valid: boolean;
}> {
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

/** Consomme le token (POST uniquement). */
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

  const hash = hashInviteToken(token);
  const athlete = await prisma.user.findFirst({
    where: {
      inviteToken: hash,
      role: Role.ADHERENT,
      inviteTokenExpiresAt: { gt: new Date() },
    },
    select: { id: true, firstLoginAt: true },
  });

  if (!athlete) {
    return { ok: false, message: "Lien invalide ou expiré." };
  }

  await prisma.user.update({
    where: { id: athlete.id },
    data: {
      inviteToken: null,
      inviteTokenExpiresAt: null,
      firstLoginAt: athlete.firstLoginAt ?? new Date(),
    },
  });

  await writeAuditLog({
    actorId: athlete.id,
    action: "invite.accept",
    entityType: "User",
    entityId: athlete.id,
  });

  await setDemoSession(athlete.id);
  redirect("/dashboard/adherent");
}
