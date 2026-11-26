"use server";

import { revalidatePath } from "next/cache";
import { Role } from "@prisma/client";
import { redirect } from "next/navigation";
import { requireSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { maybeUpdatePersonalRecord } from "@/lib/records/update";
import { parseSessionSetForm } from "@/lib/validation/forms";

export type ActionState = {
  ok: boolean;
  message: string;
  recordBroken?: boolean;
};

export async function logSessionSet(
  _prev: ActionState | null,
  formData: FormData,
): Promise<ActionState> {
  let session;
  try {
    session = await requireSession([Role.ADHERENT, Role.BOX]);
  } catch {
    redirect("/mon-espace");
  }

  let input;
  try {
    input = parseSessionSetForm(formData);
  } catch {
    return {
      ok: false,
      message: "Vérifie exercice, charge, reps et séries.",
    };
  }

  const today = new Date();
  today.setHours(12, 0, 0, 0);

  let existing = await prisma.trainingSession.findFirst({
    where: { userId: session.id, date: today },
  });

  if (!existing) {
    existing = await prisma.trainingSession.create({
      data: {
        userId: session.id,
        date: today,
        notes: input.notes,
      },
    });
  } else if (input.notes) {
    await prisma.trainingSession.update({
      where: { id: existing.id },
      data: { notes: input.notes },
    });
  }

  await prisma.sessionSet.create({
    data: {
      sessionId: existing.id,
      exercise: input.exercise,
      weightKg: input.weightKg,
      reps: input.reps,
      sets: input.sets,
    },
  });

  const bodyWeightRaw = formData.get("bodyWeightKg");
  if (bodyWeightRaw != null && String(bodyWeightRaw).trim() !== "") {
    const bodyWeightKg = Number(String(bodyWeightRaw).replace(",", "."));
    if (Number.isFinite(bodyWeightKg) && bodyWeightKg > 0) {
      await prisma.bodyWeightLog.create({
        data: {
          userId: session.id,
          weightKg: bodyWeightKg,
          loggedAt: today,
        },
      });
      await prisma.athleteProfile.upsert({
        where: { userId: session.id },
        create: { userId: session.id, bodyWeightKg },
        update: { bodyWeightKg },
      });
    }
  }

  const recordBroken = await maybeUpdatePersonalRecord({
    userId: session.id,
    exercise: input.exercise,
    weightKg: input.weightKg,
    achievedAt: today,
  });

  revalidatePath("/dashboard/adherent");
  revalidatePath("/dashboard/coach");

  return {
    ok: true,
    message: recordBroken
      ? "Série enregistrée. Nouveau record !"
      : "Série enregistrée.",
    recordBroken,
  };
}
