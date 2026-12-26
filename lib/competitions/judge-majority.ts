import { judgeSlots, normalizeJudgeCount } from "@/lib/competitions/judge-count";

export type JudgeSlot = 1 | 2 | 3;

export type JudgeVoteView = {
  judgeIndex: JudgeSlot;
  success: boolean | null;
};

export type JudgeDecisionState =
  | { kind: "pending"; votesNeeded: number }
  | { kind: "tie" }
  | { kind: "decided"; success: boolean };

function tallyVotes(votes: Array<{ success: boolean }>) {
  let white = 0;
  let red = 0;
  for (const vote of votes) {
    if (vote.success) white += 1;
    else red += 1;
  }
  return { white, red };
}

/**
 * Décision juges selon le mode plateau.
 * - 1 juge : blanc → Bon, rouge → Nul (dès le vote).
 * - 3 juges : majorité 2/3 quand les 3 ont voté.
 * - 2 juges : 2 blancs ou 2 rouges → auto ; 1-1 → égalité (coach tranche).
 */
export function resolveJudgeDecision(
  votes: Array<{ judgeIndex: number; success: boolean }>,
  judgeCountInput?: number | null,
): JudgeDecisionState {
  const judgeCount = normalizeJudgeCount(judgeCountInput);
  const active = votes.filter((vote) =>
    judgeSlots(judgeCount).includes(vote.judgeIndex as 1 | 2 | 3),
  );

  if (active.length < judgeCount) {
    return {
      kind: "pending",
      votesNeeded: judgeCount - active.length,
    };
  }

  const sample = active.slice(0, judgeCount);
  const { white, red } = tallyVotes(sample);

  if (judgeCount === 1) {
    return { kind: "decided", success: sample[0]?.success === true };
  }

  if (judgeCount === 2) {
    if (white === 2) return { kind: "decided", success: true };
    if (red === 2) return { kind: "decided", success: false };
    return { kind: "tie" };
  }

  if (white >= 2) return { kind: "decided", success: true };
  if (red >= 2) return { kind: "decided", success: false };
  return { kind: "tie" };
}

/** @deprecated Préférer resolveJudgeDecision. */
export function resolveJudgeMajority(
  votes: Array<{ judgeIndex: number; success: boolean }>,
  judgeCountInput?: number | null,
): boolean | null {
  const state = resolveJudgeDecision(votes, judgeCountInput);
  if (state.kind === "decided") return state.success;
  return null;
}

export function buildJudgeLights(
  votes: Array<{ judgeIndex: number; success: boolean }>,
  judgeCountInput?: number | null,
): JudgeVoteView[] {
  const judgeCount = normalizeJudgeCount(judgeCountInput);
  return judgeSlots(judgeCount).map((judgeIndex) => {
    const vote = votes.find((item) => item.judgeIndex === judgeIndex);
    return {
      judgeIndex,
      success: vote ? vote.success : null,
    };
  });
}