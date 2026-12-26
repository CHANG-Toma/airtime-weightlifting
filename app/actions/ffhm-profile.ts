"use server";

import { revalidatePath } from "next/cache";
import { EntryStatus, Role } from "@prisma/client";
import { requireSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { checkRateLimit, pruneRateLimitBuckets } from "@/lib/security/rate-limit";
import { z } from "zod";

const profileSchema = z.object({
  birthYear: z.coerce.number().int().min(1940).max(new Date().getFullYear() - 5),
  bodyWeightKg: z.coerce.number().min(25).max(200),
  /** Catégorie calculée côté client : acceptée seulement si pas d’engagement à venir. */
  weightCategory: z.string().trim().min(1).max(20),
});

export type FfhmProfileActionState = {
  ok: boolean;
  message: string;
};

/** Met à jour année / poids. La catégorie est verrouillée si engagement compétition. */
export async function updateAdherentFfhmProfile(
  _prev: FfhmProfileActionState | null,
  formData: FormData,
): Promise<FfhmProfileActionState> {
  let session;
  try {
    session = await requireSession([Role.ADHERENT]);
  } catch {
    return { ok: false, message: "Reconnecte-toi pour enregistrer." };
  }

  pruneRateLimitBuckets();
  const limited = checkRateLimit(`ffhm-profile:${session.id}`, 20, 60_000);
  if (!limited.ok) {
    return { ok: false, message: "Trop de tentatives. Réessaie dans un instant." };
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

  const upcomingEntry = await prisma.competitionEntry.findFirst({
    where: {
      userId: session.id,
      status: { in: [EntryStatus.REGISTERED, EntryStatus.DRAFT] },
      competition: { date: { gte: new Date() } },
    },
    select: { id: true },
  });

  const existing = await prisma.athleteProfile.findUnique({
    where: { userId: session.id },
    select: { weightCategory: true },
  });

  // Anti-fraude catégorie : si engagement à venir, garder la catégorie coach/existante.
  const nextCategory = upcomingEntry
    ? (existing?.weightCategory ?? weightCategory)
    : weightCategory;

  if (
    upcomingEntry &&
    existing?.weightCategory &&
    existing.weightCategory !== weightCategory
  ) {
    return {
      ok: false,
      message:
        "Catégorie verrouillée : tu es déjà engagé sur une compétition à venir. Demande au coach.",
    };
  }

  await prisma.athleteProfile.upsert({
    where: { userId: session.id },
    create: {
      userId: session.id,
      birthDate,
      bodyWeightKg: input.bodyWeightKg,
      weightCategory: nextCategory,
    },
    update: {
      birthDate,
      bodyWeightKg: input.bodyWeightKg,
      weightCategory: nextCategory,
    },
  });

  revalidatePath("/dashboard/adherent/ffhm");
  revalidatePath("/dashboard/adherent");
  revalidatePath(`/dashboard/coach/adherents/${session.id}`);

  return { ok: true, message: "Catégorie enregistrée." };
}
