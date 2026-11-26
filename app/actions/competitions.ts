"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { getCompetitionEligibilityIssues } from "@/lib/competitions/eligibility";
import { requireSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import {
  parseCompetitionEntryForm,
  parseCompetitionForm,
} from "@/lib/validation/forms";

export type CompetitionActionState = {
  ok: boolean;
  message: string;
};

async function requireStaff() {
  try {
    return await requireSession([Role.COACH, Role.PRESIDENT]);
  } catch {
    redirect("/mon-espace");
  }
}

export async function createCompetition(
  _prev: CompetitionActionState | null,
  formData: FormData,
): Promise<CompetitionActionState> {
  await requireStaff();

  let input;
  try {
    input = parseCompetitionForm(formData);
  } catch {
    return { ok: false, message: "Nom et date obligatoires." };
  }

  await prisma.competition.create({
    data: {
      name: input.name,
      date: input.date,
      location: input.location,
    },
  });

  revalidatePath("/dashboard/coach/competitions");
  revalidatePath("/dashboard/coach");
  redirect("/dashboard/coach/competitions");
}

export async function registerCompetitionEntry(
  _prev: CompetitionActionState | null,
  formData: FormData,
): Promise<CompetitionActionState> {
  await requireStaff();

  let input;
  try {
    input = parseCompetitionEntryForm(formData);
  } catch {
    return { ok: false, message: "Vérifie l'athlète et l'engagement." };
  }

  const [athlete, competition] = await Promise.all([
    prisma.user.findFirst({
      where: { id: input.userId, role: Role.ADHERENT },
      include: { profile: true },
    }),
    prisma.competition.findUnique({ where: { id: input.competitionId } }),
  ]);

  if (!athlete || !competition) {
    return { ok: false, message: "Athlète ou compétition introuvable." };
  }

  const issues = getCompetitionEligibilityIssues(
    athlete.profile,
    competition.date,
  );
  if (issues.length > 0) {
    const labels = {
      licence: "licence FFHM",
      health: "attestation santé",
      membership: "cotisation",
    };
    return {
      ok: false,
      message: `Inscription bloquée: ${issues.map((i) => labels[i]).join(", ")}.`,
    };
  }

  await prisma.competitionEntry.upsert({
    where: {
      competitionId_userId: {
        competitionId: input.competitionId,
        userId: input.userId,
      },
    },
    create: {
      competitionId: input.competitionId,
      userId: input.userId,
      category: input.category ?? athlete.profile?.weightCategory,
      declaredTotal: input.declaredTotal,
      status: input.status,
    },
    update: {
      category: input.category ?? athlete.profile?.weightCategory,
      declaredTotal: input.declaredTotal,
      status: input.status,
    },
  });

  revalidatePath("/dashboard/coach/competitions");
  revalidatePath("/dashboard/coach");
  revalidatePath(`/dashboard/coach/adherents/${input.userId}`);

  return { ok: true, message: `${athlete.name} inscrit.` };
}
