"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { EntryStatus, Role } from "@prisma/client";
import {
  formatEligibilityBlockMessage,
  getCompetitionEligibilityIssues,
  isEntryDeadlinePassed,
} from "@/lib/competitions/eligibility";
import { COACH_STAFF_ROLES } from "@/lib/auth/roles";
import { requireSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { writeAuditLog } from "@/lib/security/audit";
import { parseJudgeCount } from "@/lib/competitions/judge-count";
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
    return await requireSession([...COACH_STAFF_ROLES]);
  } catch {
    redirect("/mon-espace");
  }
}

export async function importNearbyCompetition(formData: FormData) {
  await requireStaff();

  const name = String(formData.get("name") ?? "").trim().slice(0, 160);
  const dateRaw = String(formData.get("date") ?? "").trim();
  const location =
    String(formData.get("location") ?? "").trim().slice(0, 160) || null;
  const date = new Date(dateRaw);
  if (!name || name.length < 2 || Number.isNaN(date.getTime())) return;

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

  const judgeCountParsed = parseJudgeCount(Number(formData.get("judgeCount")));
  const judgeCount = judgeCountParsed ?? 3;

  await prisma.competition.create({
    data: {
      name: input.name,
      date: input.date,
      location: input.location,
      entryDeadline,
      judgeCount,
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
  const session = await requireStaff();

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

  if (isEntryDeadlinePassed(competition.entryDeadline)) {
    return {
      ok: false,
      message: "Date limite d’engagement dépassée.",
    };
  }

  const issues = getCompetitionEligibilityIssues(
    athlete.profile,
    competition.date,
  );
  if (issues.length > 0) {
    return {
      ok: false,
      message: formatEligibilityBlockMessage(
        issues,
        competition.date,
        athlete.profile,
      ),
    };
  }

  const existing = await prisma.competitionEntry.findUnique({
    where: {
      competitionId_userId: {
        competitionId: input.competitionId,
        userId: input.userId,
      },
    },
    select: { id: true, status: true },
  });

  if (existing?.status === EntryStatus.COMPLETED) {
    return {
      ok: false,
      message: "Engagement déjà terminé : impossible de le réinscrire.",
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
      // Ne jamais rétrograder un statut terminé (gardé ci-dessus).
      status: input.status,
    },
  });

  await writeAuditLog({
    actorId: session.id,
    action: "competition.register",
    entityType: "Competition",
    entityId: input.competitionId,
    meta: { userId: input.userId },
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
  const session = await requireStaff();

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
    return {
      ok: false,
      message: formatEligibilityBlockMessage(
        issues,
        input.date,
        athlete.profile,
      ),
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

  if (isEntryDeadlinePassed(competition.entryDeadline)) {
    return {
      ok: false,
      message: "Date limite d’engagement dépassée.",
    };
  }

  const existing = await prisma.competitionEntry.findUnique({
    where: {
      competitionId_userId: {
        competitionId: competition.id,
        userId: input.userId,
      },
    },
    select: { status: true },
  });
  if (existing?.status === EntryStatus.COMPLETED) {
    return {
      ok: false,
      message: "Engagement déjà terminé : impossible de le réinscrire.",
    };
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

  await writeAuditLog({
    actorId: session.id,
    action: "competition.registerNearby",
    entityType: "Competition",
    entityId: competition.id,
    meta: { userId: input.userId },
  });

  revalidatePath("/dashboard/coach/competitions");
  revalidatePath("/dashboard/coach");
  revalidatePath(`/dashboard/coach/adherents/${input.userId}`);

  return { ok: true, message: `${athlete.name} inscrit.` };
}
