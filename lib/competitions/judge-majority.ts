export type JudgeSlot = 1 | 2 | 3;

export type JudgeVoteView = {
  judgeIndex: JudgeSlot;
  success: boolean | null;
};

/**
 * Décision seulement quand les 3 juges ont voté.
 * Majorité 2/3 : blanc → validé, rouge → manqué (les voyants restent individuels).
 */
export function resolveJudgeMajority(
  votes: Array<{ judgeIndex: number; success: boolean }>,
): boolean | null {
  if (votes.length < 3) return null;

  let white = 0;
  let red = 0;
  for (const vote of votes) {
    if (vote.success) white += 1;
    else red += 1;
  }
  if (white >= 2) return true;
  if (red >= 2) return false;
  return null;
}

export function buildJudgeLights(
  votes: Array<{ judgeIndex: number; success: boolean }>,
): JudgeVoteView[] {
  return ([1, 2, 3] as const).map((judgeIndex) => {
    const vote = votes.find((item) => item.judgeIndex === judgeIndex);
    return {
      judgeIndex,
      success: vote ? vote.success : null,
    };
  });
}
