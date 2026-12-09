"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { EntryStatus, Role } from "@prisma/client";
import { getCompetitionEligibilityIssues } from "@/lib/competitions/eligibility";
import { requireSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import {
  parseCompetitionEntryForm,
  parseCompetitionForm,
  parseNearbyCompetitionEntryForm,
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

export async function importNearbyCompetition(formData: FormData) {
  await requireStaff();

  const name = String(formData.get("name") ?? "").trim();
  const dateRaw = String(formData.get("date") ?? "");
  const location = String(formData.get("location") ?? "").trim() || null;
  const date = new Date(dateRaw);
  if (!name || Number.isNaN(date.getTime())) return;

  const existing = await prisma.competition.findFirst({
    where: { name, date },
  });
  if (existing) {
    revalidatePath("/dashboard/coach/competitions");
    return;
  }

  const entryDeadline = new Date(date);
  entryDeadline.setDate(entryDeadline.getDate() - 7);

  await prisma.competition.create({
    data: { name, date, location, entryDeadline },
  });

  revalidatePath("/dashboard/coach/competitions");
  revalidatePath("/dashboard/coach");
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

  const deadlineRaw = formData.get("entryDeadline");
  let entryDeadline: Date | null = null;
  if (deadlineRaw != null && String(deadlineRaw).trim() !== "") {
    const parsed = new Date(String(deadlineRaw));
    if (!Number.isNaN(parsed.getTime())) entryDeadline = parsed;
  } else {
    entryDeadline = new Date(input.date);
    entryDeadline.setDate(entryDeadline.getDate() - 7);
  }

  await prisma.competition.create({
    data: {
      name: input.name,
      date: input.date,
      location: input.location,
      entryDeadline,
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

/** Importe la compétition FFHM si besoin, puis inscrit l'adhérent. */
export async function registerNearbyCompetitionEntry(
  _prev: CompetitionActionState | null,
  formData: FormData,
): Promise<CompetitionActionState> {
  await requireStaff();

  let input;
  try {
    input = parseNearbyCompetitionEntryForm(formData);
  } catch {
    return { ok: false, message: "Vérifie l'athlète et la compétition." };
  }

  const athlete = await prisma.user.findFirst({
    where: { id: input.userId, role: Role.ADHERENT },
    include: { profile: true },
  });
  if (!athlete) {
    return { ok: false, message: "Athlète introuvable." };
  }

  const issues = getCompetitionEligibilityIssues(
    athlete.profile,
    input.date,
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

  let competition = await prisma.competition.findFirst({
    where: { name: input.name, date: input.date },
  });

  if (!competition) {
    const entryDeadline = new Date(input.date);
    entryDeadline.setDate(entryDeadline.getDate() - 7);
    competition = await prisma.competition.create({
      data: {
        name: input.name,
        date: input.date,
        location: input.location,
        entryDeadline,
      },
    });
  }

  await prisma.competitionEntry.upsert({
    where: {
      competitionId_userId: {
        competitionId: competition.id,
        userId: input.userId,
      },
    },
    create: {
      competitionId: competition.id,
      userId: input.userId,
      category: input.category ?? athlete.profile?.weightCategory,
      declaredTotal: input.declaredTotal,
      status: EntryStatus.REGISTERED,
    },
    update: {
      category: input.category ?? athlete.profile?.weightCategory,
      declaredTotal: input.declaredTotal,
      status: EntryStatus.REGISTERED,
    },
  });

  revalidatePath("/dashboard/coach/competitions");
  revalidatePath("/dashboard/coach");
  revalidatePath(`/dashboard/coach/adherents/${input.userId}`);

  return { ok: true, message: `${athlete.name} inscrit.` };
}
