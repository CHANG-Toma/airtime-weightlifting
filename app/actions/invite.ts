"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { createInviteToken, hashInviteToken } from "@/lib/auth/invite-token";
import { requireSession, setDemoSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { buildInviteUrl, sendInviteEmail } from "@/lib/email/send-invite";

export type InviteActionState = {
  ok: boolean;
  message: string;
  /** Présent en local si SMTP n'est pas configuré. */
  inviteUrl?: string;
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
  await requireCoach();

  const userId = String(formData.get("userId") ?? "");
  if (!userId) {
    return { ok: false, message: "Adhérent introuvable." };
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

  revalidatePath(`/dashboard/coach/adherents/${athlete.id}`);
  revalidatePath("/dashboard/coach/adherents");

  if (sent.mode === "dev") {
    return {
      ok: true,
      message: "Lien prêt (email non configuré en local).",
      inviteUrl: sent.inviteUrl,
    };
  }

  return { ok: true, message: "Invitation envoyée." };
}

export async function acceptAthleteInvite(rawToken: string) {
  const token = rawToken.trim();
  if (!token) redirect("/mon-espace");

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
    redirect("/mon-espace?invite=invalid");
  }

  await prisma.user.update({
    where: { id: athlete.id },
    data: {
      inviteToken: null,
      inviteTokenExpiresAt: null,
      firstLoginAt: athlete.firstLoginAt ?? new Date(),
    },
  });

  await setDemoSession(athlete.id);
  redirect("/dashboard/adherent");
}
