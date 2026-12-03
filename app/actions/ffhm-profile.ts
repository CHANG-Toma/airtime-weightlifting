"use server";

import { revalidatePath } from "next/cache";
import { Role } from "@prisma/client";
import { requireSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { z } from "zod";

const profileSchema = z.object({
  birthYear: z.coerce.number().int().min(1940).max(new Date().getFullYear() - 5),
  bodyWeightKg: z.coerce.number().min(25).max(200),
  weightCategory: z.string().trim().min(1).max(20),
});

export type FfhmProfileActionState = {
  ok: boolean;
  message: string;
};

/** Met à jour année / poids / catégorie FFHM de l'adhérent connecté. */
export async function updateAdherentFfhmProfile(
  _prev: FfhmProfileActionState | null,
  formData: FormData,
): Promise<FfhmProfileActionState> {
  let session;
  try {
    session = await requireSession([Role.ADHERENT, Role.BOX]);
  } catch {
    return { ok: false, message: "Reconnecte-toi pour enregistrer." };
  }

  let input;
  try {
    input = profileSchema.parse({
      birthYear: formData.get("birthYear"),
      bodyWeightKg: formData.get("bodyWeightKg"),
      weightCategory: formData.get("weightCategory"),
    });
  } catch {
    return { ok: false, message: "Vérifie année, poids et catégorie." };
  }

  const birthDate = new Date(Date.UTC(input.birthYear, 0, 1));
  const weightCategory = input.weightCategory
    .replace(/\s*kg$/i, "")
    .replace(/^-/, "")
    .trim();

  await prisma.athleteProfile.upsert({
    where: { userId: session.id },
    create: {
      userId: session.id,
      birthDate,
      bodyWeightKg: input.bodyWeightKg,
      weightCategory,
    },
    update: {
      birthDate,
      bodyWeightKg: input.bodyWeightKg,
      weightCategory,
    },
  });

  revalidatePath("/dashboard/adherent/ffhm");
  revalidatePath("/dashboard/adherent");
  revalidatePath(`/dashboard/coach/adherents/${session.id}`);

  return { ok: true, message: "Catégorie enregistrée." };
}
