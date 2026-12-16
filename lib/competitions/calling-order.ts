import {
  nextLiveAttempt,
  type LiveAttemptBars,
  type LiveLift,
} from "@/lib/competitions/live-attempt";
import {
  inferBarPlatform,
  type BarPlatform,
} from "@/lib/competitions/plate-loading";

export type CallingEntry = LiveAttemptBars & {
  id: string;
  lotNumber: number | null;
  progression: number;
  present: boolean | null;
  status: string;
  category?: string | null;
  user: { name: string };
};

export type CallingCandidate = {
  entryId: string;
  name: string;
  lift: LiveLift;
  attempt: 1 | 2 | 3;
  weight: number;
  lotNumber: number;
  progression: number;
  category: string | null;
  platform: BarPlatform;
};

/** Candidats avec un prochain essai déclaré (poids) et non jugé. */
export function listCallingCandidates(
  entries: CallingEntry[],
): CallingCandidate[] {
  const candidates: CallingCandidate[] = [];
  for (const entry of entries) {
    if (entry.present !== true) continue;
    if (entry.status === "COMPLETED") continue;
    const focus = nextLiveAttempt(entry);
    if (!focus || focus.weight == null || focus.ok != null) continue;
    candidates.push({
      entryId: entry.id,
      name: entry.user.name,
      lift: focus.lift,
      attempt: focus.attempt,
      weight: focus.weight,
      lotNumber: entry.lotNumber ?? 9999,
      progression: entry.progression,
      category: entry.category ?? null,
      platform: inferBarPlatform(entry.category),
    });
  }
  return candidates;
}

/**
 * Ordre IWF club : poids → n° essai → progression (levé tôt) → lot.
 * @see docs/process.md §4
 */
export function sortCallingOrder(
  candidates: CallingCandidate[],
): CallingCandidate[] {
  return [...candidates].sort((a, b) => {
    if (a.weight !== b.weight) return a.weight - b.weight;
    if (a.attempt !== b.attempt) return a.attempt - b.attempt;
    if (a.progression !== b.progression) return a.progression - b.progression;
    return a.lotNumber - b.lotNumber;
  });
}

export function pickNextLifter(
  entries: CallingEntry[],
): CallingCandidate | null {
  const sorted = sortCallingOrder(listCallingCandidates(entries));
  return sorted[0] ?? null;
}
