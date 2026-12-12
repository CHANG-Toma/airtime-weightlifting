"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { EntryTestStatus, Role } from "@prisma/client";
import { requireSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db";

export type BoxActionState = { ok: boolean; message: string };

export async function requestEntryTest(
  _prev: BoxActionState | null,
  _formData: FormData,
): Promise<BoxActionState> {
  let session;
  try {
    session = await requireSession([Role.BOX, Role.ADHERENT]);
  } catch {
    redirect("/mon-espace");
  }

  await prisma.entryTest.create({
    data: {
      userId: session.id,
      status: EntryTestStatus.INTERESTED,
    },
  });

  revalidatePath("/dashboard/adherent");
  revalidatePath("/dashboard/coach");
  revalidatePath("/dashboard/coach/box");
  return { ok: true, message: "Demande de test d'entrée envoyée." };
}

export async function markEntryTestPassed(formData: FormData) {
  try {
    await requireSession([Role.COACH, Role.PRESIDENT]);
  } catch {
    redirect("/mon-espace");
  }

  const testId = String(formData.get("testId") ?? "");
  if (!testId) return;

  const existing = await prisma.entryTest.findUnique({
    where: { id: testId },
    select: { id: true, userId: true, user: { select: { role: true } } },
  });
  if (!existing || existing.user.role !== Role.BOX) return;

  await prisma.entryTest.update({
    where: { id: testId },
    data: {
      status: EntryTestStatus.PASSED,
      testedAt: new Date(),
    },
  });

  await prisma.user.update({
    where: { id: existing.userId },
    data: { role: Role.ADHERENT },
  });

  revalidatePath("/dashboard/coach");
  revalidatePath("/dashboard/coach/box");
}

export async function reserveSlot(
  _prev: BoxActionState | null,
  formData: FormData,
): Promise<BoxActionState> {
  let session;
  try {
    session = await requireSession([Role.BOX, Role.ADHERENT]);
  } catch {
    redirect("/mon-espace");
  }

  const slotId = String(formData.get("slotId") ?? "");
  if (!slotId) return { ok: false, message: "Créneau introuvable." };

  try {
    await prisma.$transaction(async (tx) => {
      const slot = await tx.trainingSlot.findUnique({
        where: { id: slotId },
        include: { _count: { select: { reservations: true } } },
      });
      if (!slot) {
        throw new Error("NOT_FOUND");
      }
      if (session.role === Role.BOX && !slot.openToBox) {
        throw new Error("BOX_FORBIDDEN");
      }
      if (slot._count.reservations >= slot.capacity) {
        throw new Error("FULL");
      }

      await tx.reservation.create({
        data: { slotId, userId: session.id },
      });
    });
  } catch (error) {
    const code =
      error && typeof error === "object" && "code" in error
        ? String((error as { code: unknown }).code)
        : null;
    const message =
      error instanceof Error ? error.message : code === "P2002" ? "DUPLICATE" : "";

    if (message === "NOT_FOUND") {
      return { ok: false, message: "Créneau introuvable." };
    }
    if (message === "BOX_FORBIDDEN") {
      return { ok: false, message: "Créneau réservé au club." };
    }
    if (message === "FULL") {
      return { ok: false, message: "Créneau complet." };
    }
    return { ok: false, message: "Déjà réservé sur ce créneau." };
  }

  revalidatePath("/dashboard/adherent");
  revalidatePath("/dashboard/coach/entrainement");
  revalidatePath("/dashboard/coach/box");
  return { ok: true, message: "Séance réservée." };
}
