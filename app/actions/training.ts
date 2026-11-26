"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { requireSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import {
  parseTrainingSlotForm,
  parseWorkoutBlockForm,
} from "@/lib/validation/forms";

export type TrainingActionState = {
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

function revalidateTraining() {
  revalidatePath("/dashboard/coach/entrainement");
  revalidatePath("/dashboard/coach");
  revalidatePath("/dashboard/coach/box");
  revalidatePath("/dashboard/adherent");
}

export async function createTrainingSlot(
  _prev: TrainingActionState | null,
  formData: FormData,
): Promise<TrainingActionState> {
  await requireStaff();

  let input;
  try {
    input = parseTrainingSlotForm(formData);
  } catch {
    return { ok: false, message: "Vérifie la date, l'heure et le coach." };
  }

  await prisma.trainingSlot.create({
    data: {
      title: input.title,
      notes: input.notes,
      startsAt: input.startsAt,
      endsAt: input.endsAt,
      capacity: input.capacity,
      coachName: input.coachName,
      openToBox: input.openToBox,
    },
  });

  revalidateTraining();
  return { ok: true, message: "Séance créée." };
}

export async function deleteTrainingSlot(formData: FormData) {
  await requireStaff();
  const slotId = String(formData.get("slotId") ?? "");
  if (!slotId) return;

  await prisma.trainingSlot.delete({ where: { id: slotId } });
  revalidateTraining();
}

export async function cancelReservation(formData: FormData) {
  let session;
  try {
    session = await requireSession([Role.ADHERENT, Role.BOX]);
  } catch {
    redirect("/mon-espace");
  }

  const slotId = String(formData.get("slotId") ?? "");
  if (!slotId) return;

  await prisma.reservation.deleteMany({
    where: { slotId, userId: session.id },
  });

  revalidatePath("/dashboard/adherent");
  revalidatePath("/dashboard/coach/entrainement");
}

export async function addWorkoutBlock(
  _prev: TrainingActionState | null,
  formData: FormData,
): Promise<TrainingActionState> {
  await requireStaff();

  let input;
  try {
    input = parseWorkoutBlockForm(formData);
  } catch {
    return {
      ok: false,
      message: "Vérifie exercice, pourcentage, séries et reps.",
    };
  }

  const slot = await prisma.trainingSlot.findUnique({
    where: { id: input.slotId },
    select: { id: true, _count: { select: { workoutBlocks: true } } },
  });
  if (!slot) {
    return { ok: false, message: "Créneau introuvable." };
  }

  await prisma.workoutBlock.create({
    data: {
      slotId: input.slotId,
      order: slot._count.workoutBlocks,
      exercise: input.exercise,
      pctOfMax: input.pctOfMax,
      sets: input.sets,
      reps: input.reps,
      coachingTip: input.coachingTip,
    },
  });

  revalidateTraining();
  return { ok: true, message: "Bloc ajouté." };
}

export async function deleteWorkoutBlock(formData: FormData) {
  await requireStaff();
  const blockId = String(formData.get("blockId") ?? "");
  if (!blockId) return;

  await prisma.workoutBlock.delete({ where: { id: blockId } });
  revalidateTraining();
}
