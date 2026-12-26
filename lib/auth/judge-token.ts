import { createHmac, timingSafeEqual } from "node:crypto";
import { resolveSessionSecret } from "@/lib/auth/session-token";
import {
  normalizeJudgeCount,
  type JudgeCount,
  judgeSlots,
} from "@/lib/competitions/judge-count";

export type JudgeSlot = 1 | 2 | 3;

export const JUDGE_COOKIE = "aw-judge-seat";

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  secure: process.env.NODE_ENV === "production",
  /** Une journée de compétition. */
  maxAge: 60 * 60 * 24,
};

export function getJudgeCookieOptions() {
  return cookieOptions;
}

function resolveJudgeSecret(
  env: NodeJS.ProcessEnv = process.env,
): string | null {
  return resolveSessionSecret(env);
}

/** Token signé compétition + siège juge (lien coach → téléphone). */
export function signJudgeSeatToken(
  competitionId: string,
  judgeIndex: JudgeSlot,
  secret: string,
): string {
  const payload = `${competitionId}.${judgeIndex}`;
  const sig = createHmac("sha256", secret).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyJudgeSeatToken(
  token: string,
  secret: string,
): { competitionId: string; judgeIndex: JudgeSlot } | null {
  const parts = token.split(".");
  if (parts.length < 3) return null;

  const sig = parts[parts.length - 1] ?? "";
  const judgeRaw = parts[parts.length - 2] ?? "";
  const competitionId = parts.slice(0, -2).join(".");
  const judgeIndex = Number(judgeRaw);

  if (
    !competitionId ||
    !sig ||
    (judgeIndex !== 1 && judgeIndex !== 2 && judgeIndex !== 3)
  ) {
    return null;
  }

  const payload = `${competitionId}.${judgeIndex}`;
  const expected = createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");

  try {
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
    return { competitionId, judgeIndex: judgeIndex as JudgeSlot };
  } catch {
    return null;
  }
}

export function buildJudgeSeatUrls(
  competitionId: string,
  origin: string,
  options: {
    env?: NodeJS.ProcessEnv;
    judgeCount?: number | null;
  } = {},
): { seat: JudgeSlot; url: string }[] | null {
  const secret = resolveJudgeSecret(options.env);
  if (!secret) return null;

  const judgeCount = normalizeJudgeCount(options.judgeCount) as JudgeCount;
  const base = origin.replace(/\/$/, "");
  return judgeSlots(judgeCount).map((seat) => ({
    seat,
    url: `${base}/juge/${competitionId}?seat=${seat}&t=${signJudgeSeatToken(competitionId, seat, secret)}`,
  }));
}

export function resolveJudgeSecretOrThrow(
  env: NodeJS.ProcessEnv = process.env,
): string {
  const secret = resolveJudgeSecret(env);
  if (!secret) {
    throw new Error("SESSION_SECRET manquant (min. 32 caractères).");
  }
  return secret;
}
