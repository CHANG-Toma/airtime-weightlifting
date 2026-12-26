"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import {
  JUDGE_COOKIE,
  getJudgeCookieOptions,
  resolveJudgeSecretOrThrow,
  signJudgeSeatToken,
  verifyJudgeSeatToken,
  type JudgeSlot,
} from "@/lib/auth/judge-token";
import { applyAttemptDecision } from "@/lib/competitions/apply-attempt";
import {
  isJudgeSeatActive,
  normalizeJudgeCount,
} from "@/lib/competitions/judge-count";
import { resolveJudgeDecision } from "@/lib/competitions/judge-majority";
import { nextLiveAttempt } from "@/lib/competitions/live-attempt";
import { isResultHoldActive } from "@/lib/competitions/result-hold";
import type { AttemptLift, AttemptNumber } from "@/lib/competitions/results";
import { prisma } from "@/lib/db";
import { writeAuditLog } from "@/lib/security/audit";
import { checkRateLimit, pruneRateLimitBuckets } from "@/lib/security/rate-limit";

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

export type ClaimJudgeSeatState = {
  ok: boolean;
  message: string;
  seat?: JudgeSlot;
};

function readSeatFromCookie(
  cookieValue: string | undefined,
  competitionId: string,
  secret: string,
): JudgeSlot | null {
  if (!cookieValue) return null;
  const parsed = verifyJudgeSeatToken(cookieValue, secret);
  if (!parsed || parsed.competitionId !== competitionId) return null;
  return parsed.judgeIndex;
}

/** Active un siège juge via lien signé (coach → téléphone). */
export async function claimJudgeSeat(
  _prev: ClaimJudgeSeatState | null,
  formData: FormData,
): Promise<ClaimJudgeSeatState> {
  const competitionId = String(formData.get("competitionId") ?? "").trim();
  const token = String(formData.get("token") ?? "").trim();
  const seatRaw = Number(formData.get("judgeIndex"));

  if (
    !competitionId ||
    !token ||
    (seatRaw !== 1 && seatRaw !== 2 && seatRaw !== 3)
  ) {
    return { ok: false, message: "Lien juge invalide." };
  }

  pruneRateLimitBuckets();
  const limited = checkRateLimit(`judge-claim:${competitionId}`, 30, 60_000);
  if (!limited.ok) {
    return { ok: false, message: "Trop de tentatives. Réessaie dans un instant." };
  }

  let secret: string;
  try {
    secret = resolveJudgeSecretOrThrow();
  } catch {
    return { ok: false, message: "Configuration serveur incomplète." };
  }

  const parsed = verifyJudgeSeatToken(token, secret);
  if (
    !parsed ||
    parsed.competitionId !== competitionId ||
    parsed.judgeIndex !== seatRaw
  ) {
    return { ok: false, message: "Lien juge expiré ou falsifié." };
  }

  const competition = await prisma.competition.findUnique({
    where: { id: competitionId },
    select: { id: true, judgeCount: true },
  });
  if (!competition) {
    return { ok: false, message: "Compétition introuvable." };
  }

  const judgeCountClaim = normalizeJudgeCount(competition.judgeCount);
  if (!isJudgeSeatActive(seatRaw, judgeCountClaim)) {
    return {
      ok: false,
      message:
        judgeCountClaim === 2
          ? "Cette séance est en mode 2 juges. Seuls les sièges 1 et 2 sont actifs."
          : "Siège juge invalide.",
    };
  }

  const jar = await cookies();
  jar.set(
    JUDGE_COOKIE,
    signJudgeSeatToken(competitionId, parsed.judgeIndex, secret),
    getJudgeCookieOptions(),
  );

  return {
    ok: true,
    message: "Siège activé.",
    seat: parsed.judgeIndex,
  };
}

/** Vote juge 1–3. Exige un cookie siège signé (lien coach). */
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

  pruneRateLimitBuckets();
  const limited = checkRateLimit(
    `judge-vote:${competitionId}:${judgeIndex}`,
    40,
    60_000,
  );
  if (!limited.ok) {
    return { ok: false, message: "Trop de votes. Patiente un peu." };
  }

  let secret: string;
  try {
    secret = resolveJudgeSecretOrThrow();
  } catch {
    return { ok: false, message: "Configuration serveur incomplète." };
  }

  const jar = await cookies();
  const seat = readSeatFromCookie(
    jar.get(JUDGE_COOKIE)?.value,
    competitionId,
    secret,
  );
  if (seat !== judgeIndex) {
    return {
      ok: false,
      message: "Siège non autorisé. Ouvre le lien juge fourni par le coach.",
    };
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

  const judgeCount = normalizeJudgeCount(competition.judgeCount);
  if (!isJudgeSeatActive(judgeIndex, judgeCount)) {
    return {
      ok: false,
      message:
        judgeCount === 2
          ? "Cette séance est en mode 2 juges. Le siège 3 n’est pas utilisé."
          : "Siège juge invalide.",
    };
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

  const decision = resolveJudgeDecision(votes, competition.judgeCount);
  if (decision.kind === "pending" || decision.kind === "tie") {
    revalidateJudgeSurfaces(competitionId, entry.userId);
    return {
      ok: true,
      message:
        decision.kind === "tie"
          ? "Égalité 1-1. Le coach tranche."
          : "Vote enregistré.",
    };
  }

  await applyAttemptDecision({
    entryId: entry.id,
    lift,
    attempt,
    success: decision.success,
  });

  await writeAuditLog({
    actorId: null,
    action: "judge.majority",
    entityType: "CompetitionEntry",
    entityId: entry.id,
    meta: {
      competitionId,
      lift,
      attempt,
      success: decision.success,
      judgeIndex,
    },
  });

  revalidateJudgeSurfaces(competitionId, entry.userId);
  return {
    ok: true,
    decided: true,
    message: decision.success ? "Bon (majorité)." : "Nul (majorité).",
  };
}
