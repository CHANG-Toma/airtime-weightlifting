"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import {
  applyEntryResultAndRecords,
  attemptOkField,
  type AttemptLift,
  type AttemptNumber,
} from "@/lib/competitions/results";
import { requireSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { parseAnnouncedBarsForm } from "@/lib/validation/forms";

export type SessionActionState = {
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

function revalidateSession(competitionId: string, userId?: string) {
  revalidatePath("/dashboard/coach/competitions");
  revalidatePath(`/dashboard/coach/competitions/${competitionId}/seance`);
  if (userId) revalidatePath(`/dashboard/coach/adherents/${userId}`);
}

export async function setEntryPresence(formData: FormData) {
  await requireStaff();

  const entryId = String(formData.get("entryId") ?? "");
  const presentRaw = String(formData.get("present") ?? "");
  if (!entryId || (presentRaw !== "true" && presentRaw !== "false")) return;

  const present = presentRaw === "true";
  const entry = await prisma.competitionEntry.update({
    where: { id: entryId },
    data: { present },
  });

  revalidateSession(entry.competitionId, entry.userId);
}

export async function saveAnnouncedBars(
  _prev: SessionActionState | null,
  formData: FormData,
): Promise<SessionActionState> {
  await requireStaff();

  let input;
  try {
    input = parseAnnouncedBarsForm(formData);
  } catch {
    return { ok: false, message: "Vérifie les barres annoncées." };
  }

  const entry = await prisma.competitionEntry.update({
    where: { id: input.entryId },
    data: {
      snatch1: input.snatch1,
      snatch2: input.snatch2,
      snatch3: input.snatch3,
      cleanJerk1: input.cleanJerk1,
      cleanJerk2: input.cleanJerk2,
      cleanJerk3: input.cleanJerk3,
    },
  });

  revalidateSession(entry.competitionId, entry.userId);
  return { ok: true, message: "Barres enregistrées." };
}

export async function markAttempt(formData: FormData) {
  await requireStaff();

  const entryId = String(formData.get("entryId") ?? "");
  const lift = String(formData.get("lift") ?? "") as AttemptLift;
  const attempt = Number(formData.get("attempt")) as AttemptNumber;
  const successRaw = String(formData.get("success") ?? "");

  if (
    !entryId ||
    (lift !== "snatch" && lift !== "cleanJerk") ||
    (attempt !== 1 && attempt !== 2 && attempt !== 3) ||
    (successRaw !== "true" && successRaw !== "false")
  ) {
    return;
  }

  const field = attemptOkField[lift][attempt];
  const entry = await prisma.competitionEntry.update({
    where: { id: entryId },
    data: { [field]: successRaw === "true" },
  });

  revalidateSession(entry.competitionId, entry.userId);
}

export async function finalizeCompetitionEntry(formData: FormData) {
  await requireStaff();

  const entryId = String(formData.get("entryId") ?? "");
  if (!entryId) return;

  const { entry } = await applyEntryResultAndRecords(entryId);
  revalidateSession(entry.competitionId, entry.userId);
}
