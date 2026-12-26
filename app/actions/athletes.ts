"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { COACH_STAFF_ROLES } from "@/lib/auth/roles";
import { requireSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { parseAthleteForm } from "@/lib/validation/forms";

export type AthleteActionState = {
  ok: boolean;
  message: string;
};

async function requireStaff() {
  try {
    return await requireSession([...COACH_STAFF_ROLES]);
  } catch {
    redirect("/mon-espace");
  }
}

export async function createAthlete(
  _prev: AthleteActionState | null,
  formData: FormData,
): Promise<AthleteActionState> {
  await requireStaff();

  let input;
  try {
    input = parseAthleteForm(formData);
  } catch (error) {
    const zodMessage =
      error &&
      typeof error === "object" &&
      "issues" in error &&
      Array.isArray((error as { issues: { message?: string }[] }).issues)
        ? (error as { issues: { message?: string }[] }).issues[0]?.message
        : null;
    return {
      ok: false,
      message: zodMessage ?? "Vérifie les champs de la fiche.",
    };
  }

  const existing = await prisma.user.findUnique({
    where: { email: input.email },
  });
  if (existing) {
    return { ok: false, message: "Cet email est déjà utilisé." };
  }

  const membershipPaid = formData.get("membershipPaid") === "on";

  const user = await prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      role: Role.ADHERENT,
      profile: {
        create: {
          birthDate: input.birthDate,
          weightCategory: input.weightCategory,
          ffhmLicence: input.ffhmLicence,
          guardianContact: input.guardianContact,
          healthAttestationType: input.healthAttestationType,
          healthAttestationExpiresAt: input.healthAttestationExpiresAt,
          membershipExpiresAt: input.membershipExpiresAt,
          membershipPaid,
          bodyWeightKg: input.bodyWeightKg,
        },
      },
    },
  });

  revalidatePath("/dashboard/coach");
  revalidatePath("/dashboard/coach/adherents");
  redirect(`/dashboard/coach/adherents/${user.id}`);
}

export async function updateAthlete(
  _prev: AthleteActionState | null,
  formData: FormData,
): Promise<AthleteActionState> {
  await requireStaff();
  const userId = String(formData.get("userId") ?? "");
  if (!userId) return { ok: false, message: "Adhérent introuvable." };

  let input;
  try {
    input = parseAthleteForm(formData);
  } catch (error) {
    const zodMessage =
      error &&
      typeof error === "object" &&
      "issues" in error &&
      Array.isArray((error as { issues: { message?: string }[] }).issues)
        ? (error as { issues: { message?: string }[] }).issues[0]?.message
        : null;
    return {
      ok: false,
      message:
        zodMessage ?? "Vérifie les champs (parent obligatoire si mineur).",
    };
  }

  const target = await prisma.user.findFirst({
    where: {
      id: userId,
      role: Role.ADHERENT,
    },
    select: { id: true },
  });
  if (!target) {
    return { ok: false, message: "Adhérent introuvable." };
  }

  const emailTaken = await prisma.user.findFirst({
    where: { email: input.email, NOT: { id: userId } },
  });
  if (emailTaken) {
    return { ok: false, message: "Cet email est déjà utilisé." };
  }

  const membershipPaid = formData.get("membershipPaid") === "on";

  await prisma.user.update({
    where: { id: userId },
    data: {
      name: input.name,
      email: input.email,
      profile: {
        upsert: {
          create: {
            birthDate: input.birthDate,
            weightCategory: input.weightCategory,
            ffhmLicence: input.ffhmLicence,
            guardianContact: input.guardianContact,
            healthAttestationType: input.healthAttestationType,
            healthAttestationExpiresAt: input.healthAttestationExpiresAt,
            membershipExpiresAt: input.membershipExpiresAt,
            membershipPaid,
            bodyWeightKg: input.bodyWeightKg,
          },
          update: {
            birthDate: input.birthDate,
            weightCategory: input.weightCategory,
            ffhmLicence: input.ffhmLicence,
            guardianContact: input.guardianContact,
            healthAttestationType: input.healthAttestationType,
            healthAttestationExpiresAt: input.healthAttestationExpiresAt,
            membershipExpiresAt: input.membershipExpiresAt,
            membershipPaid,
            bodyWeightKg: input.bodyWeightKg,
          },
        },
      },
    },
  });

  revalidatePath("/dashboard/coach");
  revalidatePath("/dashboard/coach/adherents");
  revalidatePath(`/dashboard/coach/adherents/${userId}`);
  revalidatePath(`/dashboard/coach/adherents/${userId}/edit`);
  revalidatePath("/dashboard/coach/sante");
  redirect(`/dashboard/coach/adherents/${userId}`);
}
