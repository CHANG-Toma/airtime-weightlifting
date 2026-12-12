"use server";

import { revalidatePath } from "next/cache";
import { Role } from "@prisma/client";
import { redirect } from "next/navigation";
import { requireSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { maybeUpdatePersonalRecord } from "@/lib/records/update";
import {
  parseScoreWorkoutBlockForm,
  parseSessionSetForm,
} from "@/lib/validation/forms";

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

/** Adhérent note un bloc programmé (charge réalisée). */
export async function scoreWorkoutBlock(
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
    input = parseScoreWorkoutBlockForm(formData);
  } catch {
    return { ok: false, message: "Vérifie la charge notée." };
  }

  const block = await prisma.workoutBlock.findUnique({
    where: { id: input.workoutBlockId },
    include: { slot: { select: { id: true, startsAt: true } } },
  });
  if (!block) {
    return { ok: false, message: "Bloc introuvable." };
  }

  // Box members must have reserved the slot; club adherents may score freely.
  if (session.role === Role.BOX) {
    const reservation = await prisma.reservation.findUnique({
      where: {
        slotId_userId: { slotId: block.slotId, userId: session.id },
      },
      select: { id: true },
    });
    if (!reservation) {
      return { ok: false, message: "Réserve ce créneau avant de noter." };
    }
  }

  const day = new Date(block.slot.startsAt);
  day.setHours(12, 0, 0, 0);

  let training = await prisma.trainingSession.findFirst({
    where: { userId: session.id, slotId: block.slotId },
  });

  if (!training) {
    training = await prisma.trainingSession.create({
      data: {
        userId: session.id,
        slotId: block.slotId,
        date: day,
      },
    });
  }

  const sets = input.sets ?? block.sets;
  const reps = input.reps ?? block.reps;

  const existingSet = await prisma.sessionSet.findFirst({
    where: {
      sessionId: training.id,
      workoutBlockId: block.id,
    },
  });

  if (existingSet) {
    await prisma.sessionSet.update({
      where: { id: existingSet.id },
      data: {
        exercise: block.exercise,
        weightKg: input.weightKg,
        sets,
        reps,
      },
    });
  } else {
    await prisma.sessionSet.create({
      data: {
        sessionId: training.id,
        workoutBlockId: block.id,
        exercise: block.exercise,
        weightKg: input.weightKg,
        sets,
        reps,
      },
    });
  }

  const recordBroken = await maybeUpdatePersonalRecord({
    userId: session.id,
    exercise: block.exercise,
    weightKg: input.weightKg,
    achievedAt: day,
  });

  revalidatePath("/dashboard/adherent");
  revalidatePath("/dashboard/coach");
  revalidatePath("/dashboard/coach/entrainement");
  revalidatePath("/dashboard/coach/adherents");

  return {
    ok: true,
    message: recordBroken
      ? "Bloc noté. Nouveau record !"
      : "Bloc noté.",
    recordBroken,
  };
}
