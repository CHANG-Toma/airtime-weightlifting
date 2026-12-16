"use server";

import { revalidatePath } from "next/cache";
import { applyAttemptDecision } from "@/lib/competitions/apply-attempt";
import { resolveJudgeMajority } from "@/lib/competitions/judge-majority";
import { nextLiveAttempt } from "@/lib/competitions/live-attempt";
import { isResultHoldActive } from "@/lib/competitions/result-hold";
import type { AttemptLift, AttemptNumber } from "@/lib/competitions/results";
import { prisma } from "@/lib/db";

function revalidateJudgeSurfaces(competitionId: string, userId?: string) {
  revalidatePath(`/affichage/${competitionId}`);
  revalidatePath(`/juge/${competitionId}`);
  revalidatePath(`/dashboard/coach/competitions/${competitionId}/seance`);
  revalidatePath("/dashboard/coach/competitions");
  if (userId) revalidatePath(`/dashboard/coach/adherents/${userId}`);
}

export type JudgeVoteState = {
  ok: boolean;
  message: string;
  decided?: boolean;
};

/** Vote juge 1–3. Pas d’auth compte : lien compétition seulement (club interne). */
export async function submitJudgeVote(
  _prev: JudgeVoteState | null,
  formData: FormData,
): Promise<JudgeVoteState> {
  const competitionId = String(formData.get("competitionId") ?? "");
  const judgeIndex = Number(formData.get("judgeIndex"));
  const successRaw = String(formData.get("success") ?? "");

  if (
    !competitionId ||
    (judgeIndex !== 1 && judgeIndex !== 2 && judgeIndex !== 3) ||
    (successRaw !== "true" && successRaw !== "false")
  ) {
    return { ok: false, message: "Vote invalide." };
  }

  const competition = await prisma.competition.findUnique({
    where: { id: competitionId },
    include: {
      liveEntry: true,
      entries: {
        where: { present: true },
        orderBy: [{ category: "asc" }, { declaredTotal: "desc" }],
      },
    },
  });
  if (!competition) {
    return { ok: false, message: "Compétition introuvable." };
  }

  if (isResultHoldActive(competition.resultHoldUntil)) {
    return { ok: false, message: "Résultat en cours d’affichage." };
  }

  if (!competition.liveClockStartedAt || !competition.liveEntryId) {
    return { ok: false, message: "Athlète pas encore appelé." };
  }

  const entry =
    competition.entries.find((item) => item.id === competition.liveEntryId) ??
    null;
  if (!entry) {
    return { ok: false, message: "Aucun athlète en plateau." };
  }

  const focus = nextLiveAttempt(entry);
  if (!focus || focus.weight == null) {
    return { ok: false, message: "Pas d’essai à juger." };
  }
  if (focus.ok != null) {
    return { ok: false, message: "Essai déjà décidé." };
  }

  const lift = focus.lift as AttemptLift;
  const attempt = focus.attempt as AttemptNumber;

  await prisma.competitionJudgeVote.upsert({
    where: {
      entryId_lift_attempt_judgeIndex: {
        entryId: entry.id,
        lift,
        attempt,
        judgeIndex,
      },
    },
    create: {
      competitionId,
      entryId: entry.id,
      lift,
      attempt,
      judgeIndex,
      success: successRaw === "true",
    },
    update: {
      success: successRaw === "true",
    },
  });

  const votes = await prisma.competitionJudgeVote.findMany({
    where: { entryId: entry.id, lift, attempt },
    select: { judgeIndex: true, success: true },
  });

  const majority = resolveJudgeMajority(votes);
  if (majority == null) {
    revalidateJudgeSurfaces(competitionId, entry.userId);
    return { ok: true, message: "Vote enregistré." };
  }

  await applyAttemptDecision({
    entryId: entry.id,
    lift,
    attempt,
    success: majority,
  });
  revalidateJudgeSurfaces(competitionId, entry.userId);
  return {
    ok: true,
    decided: true,
    message: majority ? "Bon (majorité)." : "Nul (majorité).",
  };
}
