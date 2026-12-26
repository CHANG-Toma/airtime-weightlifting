"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { COACH_STAFF_ROLES } from "@/lib/auth/roles";
import { requireSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { parseHealthForm } from "@/lib/validation/forms";

export type HealthActionState = {
  ok: boolean;
  message: string;
};

export async function updateAthleteHealth(
  _prev: HealthActionState | null,
  formData: FormData,
): Promise<HealthActionState> {
  try {
    await requireSession([...COACH_STAFF_ROLES]);
  } catch {
    redirect("/mon-espace");
  }

  let input;
  try {
    input = parseHealthForm(formData);
  } catch {
    return { ok: false, message: "Dates invalides." };
  }

  const target = await prisma.user.findFirst({
    where: {
      id: input.userId,
      role: Role.ADHERENT,
    },
    select: { id: true },
  });
  if (!target) {
    return { ok: false, message: "Adhérent introuvable." };
  }

  const membershipPaid = formData.get("membershipPaid") === "on";

  await prisma.athleteProfile.upsert({
    where: { userId: input.userId },
    create: {
      userId: input.userId,
      healthAttestationType: input.healthAttestationType,
      healthAttestationExpiresAt: input.healthAttestationExpiresAt,
      membershipExpiresAt: input.membershipExpiresAt,
      membershipPaid,
    },
    update: {
      healthAttestationType: input.healthAttestationType,
      healthAttestationExpiresAt: input.healthAttestationExpiresAt,
      membershipExpiresAt: input.membershipExpiresAt,
      membershipPaid,
    },
  });

  revalidatePath("/dashboard/coach/sante");
  revalidatePath("/dashboard/coach");
  revalidatePath(`/dashboard/coach/adherents/${input.userId}`);
  redirect(`/dashboard/coach/adherents/${input.userId}`);
}
