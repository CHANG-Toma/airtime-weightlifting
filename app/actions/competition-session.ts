"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { applyAttemptDecision } from "@/lib/competitions/apply-attempt";
import {
  computeMinNextWeight,
  previousAttemptWeight,
  weightFieldFor,
} from "@/lib/competitions/bar-weight";
import type { CallingEntry } from "@/lib/competitions/calling-order";
import { clearExpiredResultHold } from "@/lib/competitions/clear-result-hold";
import {
  attemptBar,
  inferredAttemptWeight,
  nextLiveAttempt,
  type LiveAttemptNumber,
} from "@/lib/competitions/live-attempt";
import { isResultHoldActive } from "@/lib/competitions/result-hold";
import { applyEntryResultAndRecords } from "@/lib/competitions/results";
import {
  attemptOkField,
  type AttemptLift,
  type AttemptNumber,
} from "@/lib/competitions/results";
import { pickNextLifter } from "@/lib/competitions/session-phase";
import { syncCompetitionSessionPhase } from "@/lib/competitions/sync-session-phase";
import { COACH_STAFF_ROLES } from "@/lib/auth/roles";
import { requireSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { writeAuditLog } from "@/lib/security/audit";
import { parseJudgeCount } from "@/lib/competitions/judge-count";
import { parseAnnouncedBarsForm } from "@/lib/validation/forms";

export type SessionActionState = {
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

function revalidateSession(competitionId: string, userId?: string) {
  revalidatePath("/dashboard/coach/competitions");
  revalidatePath(`/dashboard/coach/competitions/${competitionId}/seance`);
  revalidatePath(`/affichage/${competitionId}`);
  revalidatePath(`/juge/${competitionId}`);
  if (userId) revalidatePath(`/dashboard/coach/adherents/${userId}`);
}

async function loadCallingEntries(competitionId: string) {
  return prisma.competitionEntry.findMany({
    where: {
      competitionId,
      present: true,
      status: { in: ["REGISTERED", "COMPLETED"] },
    },
    include: { user: { select: { name: true } } },
    orderBy: [{ category: "asc" }, { lotNumber: "asc" }],
  });
}

/** Appelle le prochain selon l’ordre de charge → démarre le chrono. */
/** Bascule 1, 2 ou 3 juges (entre essais, pas de chrono ni résultat affiché). */
export async function setCompetitionJudgeCount(formData: FormData) {
  await requireStaff();
  const competitionId = String(formData.get("competitionId") ?? "");
  const countRaw = parseJudgeCount(Number(formData.get("judgeCount")));
  if (!competitionId || countRaw == null) return;

  await clearExpiredResultHold(competitionId);

  const competition = await prisma.competition.findUnique({
    where: { id: competitionId },
    select: {
      liveClockStartedAt: true,
      liveEntryId: true,
      resultHoldUntil: true,
    },
  });
  if (!competition) return;

  if (
    competition.liveClockStartedAt ||
    isResultHoldActive(competition.resultHoldUntil)
  ) {
    revalidateSession(competitionId);
    return;
  }

  const inactiveJudgeIndexes =
    countRaw === 1 ? [2, 3] : countRaw === 2 ? [3] : [];
  if (inactiveJudgeIndexes.length > 0) {
    await prisma.competitionJudgeVote.deleteMany({
      where: { competitionId, judgeIndex: { in: inactiveJudgeIndexes } },
    });
  }

  await prisma.competition.update({
    where: { id: competitionId },
    data: { judgeCount: countRaw },
  });

  revalidateSession(competitionId);
}

/** Coupe la pause entre arraché et épaulé-jeté (coach). */
export async function skipSessionPause(formData: FormData) {
  await requireStaff();
  const competitionId = String(formData.get("competitionId") ?? "");
  if (!competitionId) return;

  await clearExpiredResultHold(competitionId);

  const competition = await prisma.competition.findUnique({
    where: { id: competitionId },
    select: { sessionPauseEndsAt: true },
  });
  if (!competition?.sessionPauseEndsAt) {
    revalidateSession(competitionId);
    return;
  }

  await prisma.competition.update({
    where: { id: competitionId },
    data: { sessionPauseEndsAt: new Date(0) },
  });

  const entries = (await loadCallingEntries(competitionId)) as CallingEntry[];
  await syncCompetitionSessionPhase(competitionId, entries);

  revalidateSession(competitionId);
}

export async function callNextLifter(formData: FormData) {
  await requireStaff();
  const competitionId = String(formData.get("competitionId") ?? "");
  if (!competitionId) return;

  await clearExpiredResultHold(competitionId);

  const competition = await prisma.competition.findUnique({
    where: { id: competitionId },
  });
  if (!competition) return;

  // Attendre la fin de l’affichage résultat (athlète quitte le plateau).
  if (isResultHoldActive(competition.resultHoldUntil)) {
    revalidateSession(competitionId);
    return;
  }

  // Ne pas re-appeler si un chrono tourne déjà.
  if (competition.liveClockStartedAt && competition.liveEntryId) {
    revalidateSession(competitionId);
    return;
  }

  const entries = (await loadCallingEntries(competitionId)) as CallingEntry[];
  const synced = await syncCompetitionSessionPhase(competitionId, entries);
  if (synced.phase.kind !== "lift") {
    await prisma.competition.update({
      where: { id: competitionId },
      data: { liveEntryId: null, liveClockStartedAt: null },
    });
    revalidateSession(competitionId);
    return;
  }

  const next = pickNextLifter(entries, synced.pauseEndsAt);
  if (!next) {
    await prisma.competition.update({
      where: { id: competitionId },
      data: { liveEntryId: null, liveClockStartedAt: null },
    });
    revalidateSession(competitionId);
    return;
  }

  const fresh = await prisma.competition.findUnique({
    where: { id: competitionId },
    select: { barFloorKg: true },
  });

  await prisma.competitionJudgeVote.deleteMany({
    where: { competitionId },
  });

  await prisma.competition.update({
    where: { id: competitionId },
    data: {
      liveEntryId: next.entryId,
      liveClockStartedAt: new Date(),
      barFloorKg: Math.max(fresh?.barFloorKg ?? 0, next.weight),
      resultHoldUntil: null,
      resultHoldLift: null,
      resultHoldAttempt: null,
      resultHoldSuccess: null,
      resultHoldWeight: null,
    },
  });

  revalidateSession(competitionId);
}

/** Change le poids du prochain essai (rising bar). */
export async function changeNextBarWeight(
  _prev: SessionActionState | null,
  formData: FormData,
): Promise<SessionActionState> {
  await requireStaff();

  const entryId = String(formData.get("entryId") ?? "");
  const weightKg = Number(String(formData.get("weightKg") ?? "").replace(",", "."));
  if (!entryId || !Number.isFinite(weightKg) || weightKg <= 0) {
    return { ok: false, message: "Poids invalide." };
  }

  const entry = await prisma.competitionEntry.findUnique({
    where: { id: entryId },
    include: { competition: true },
  });
  if (!entry || entry.present !== true) {
    return { ok: false, message: "Athlète introuvable." };
  }

  const focus = nextLiveAttempt(entry);
  if (!focus || focus.ok != null) {
    return { ok: false, message: "Pas d’essai à modifier." };
  }

  // Si chrono déjà sous les 30 s restantes, on bloque (final call).
  const started = entry.competition.liveClockStartedAt;
  if (
    entry.competition.liveEntryId === entry.id &&
    started
  ) {
    const elapsed = (Date.now() - started.getTime()) / 1000;
    const remaining = 60 - elapsed;
    if (remaining <= 30) {
      return {
        ok: false,
        message: "Trop tard : moins de 30 s, plus de changement.",
      };
    }
  }

  const prev = previousAttemptWeight(
    entry,
    focus.lift,
    focus.attempt as AttemptNumber,
  );
  const min = computeMinNextWeight({
    barFloorKg: entry.competition.barFloorKg,
    previousWeight: prev.weight,
    previousOk: prev.ok,
  });

  if (weightKg + 1e-9 < min) {
    return {
      ok: false,
      message: `Minimum ${min} kg (rising bar).`,
    };
  }

  const field = weightFieldFor(focus.lift, focus.attempt as AttemptNumber);
  await prisma.competitionEntry.update({
    where: { id: entryId },
    data: { [field]: weightKg },
  });

  // Si cet athlète est déjà appelé, aligne le plancher.
  if (entry.competition.liveEntryId === entry.id) {
    await prisma.competition.update({
      where: { id: entry.competitionId },
      data: {
        barFloorKg: Math.max(entry.competition.barFloorKg ?? 0, weightKg),
      },
    });
  }

  revalidateSession(entry.competitionId, entry.userId);
  return { ok: true, message: "Barre mise à jour." };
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

/** Marque un essai restant comme passé / forfait (coach). */
export async function forfeitAttempt(formData: FormData) {
  await requireStaff();

  const entryId = String(formData.get("entryId") ?? "");
  const lift = String(formData.get("lift") ?? "") as AttemptLift;
  const attempt = Number(formData.get("attempt")) as AttemptNumber;
  if (
    !entryId ||
    (lift !== "snatch" && lift !== "cleanJerk") ||
    (attempt !== 1 && attempt !== 2 && attempt !== 3)
  ) {
    return;
  }

  const entry = await prisma.competitionEntry.findUnique({
    where: { id: entryId },
  });
  if (!entry || entry.present !== true) return;

  const bar = attemptBar(entry, lift, attempt as LiveAttemptNumber);
  if (bar.ok != null) return;

  const weight =
    bar.weight ??
    inferredAttemptWeight(entry, lift, attempt as LiveAttemptNumber);
  if (weight == null) return;

  const okField = attemptOkField[lift][attempt];
  const weightField = weightFieldFor(lift, attempt);
  await prisma.competitionEntry.update({
    where: { id: entryId },
    data: {
      [weightField]: weight,
      [okField]: false,
    },
  });

  revalidateSession(entry.competitionId, entry.userId);
}

export async function markAttempt(formData: FormData) {
  const session = await requireStaff();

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

  const entry = await applyAttemptDecision({
    entryId,
    lift,
    attempt,
    success: successRaw === "true",
  });

  await writeAuditLog({
    actorId: session.id,
    action: "competition.markAttempt",
    entityType: "CompetitionEntry",
    entityId: entryId,
    meta: {
      lift,
      attempt,
      success: successRaw === "true",
      override: true,
    },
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
