import {
  listCallingCandidates,
  sortCallingOrder,
  type CallingCandidate,
  type CallingEntry,
} from "@/lib/competitions/calling-order";
import { nextLiveAttempt, type LiveLift } from "@/lib/competitions/live-attempt";
import {
  inferBarPlatform,
  type BarPlatform,
} from "@/lib/competitions/plate-loading";

/** Pause réglementaire entre arraché et épaulé-jeté. */
export const SESSION_PAUSE_SECONDS = 10 * 60;

export type LiftPhaseSpec = {
  platform: BarPlatform;
  lift: LiveLift;
};

/** Ordre club : F arraché → H arraché → (pause) → F EJ → H EJ. */
export const LIFT_PHASE_ORDER: LiftPhaseSpec[] = [
  { platform: "women", lift: "snatch" },
  { platform: "men", lift: "snatch" },
  { platform: "women", lift: "cleanJerk" },
  { platform: "men", lift: "cleanJerk" },
];

export type SessionLiftPhase = LiftPhaseSpec & {
  kind: "lift";
  key: string;
};

export type SessionPausePhase = {
  kind: "pause";
  key: "pause";
  endsAt: Date | null;
  remainingSeconds: number;
};

export type SessionDonePhase = {
  kind: "done";
  key: "done";
};

export type SessionPhase =
  | SessionLiftPhase
  | SessionPausePhase
  | SessionDonePhase;

export function phaseKeyFor(platform: BarPlatform, lift: LiveLift): string {
  return `${platform}:${lift}`;
}

function isActiveEntry(entry: CallingEntry): boolean {
  return entry.present === true && entry.status !== "COMPLETED";
}

/** Athlète encore sur ce plateau + mouvement (prochain essai). */
export function athletePendingOnPhase(
  entry: CallingEntry,
  platform: BarPlatform,
  lift: LiveLift,
): boolean {
  if (!isActiveEntry(entry)) return false;
  if (inferBarPlatform(entry.category) !== platform) return false;
  const focus = nextLiveAttempt(entry);
  return focus != null && focus.lift === lift;
}

export function phaseHasPendingWork(
  entries: CallingEntry[],
  platform: BarPlatform,
  lift: LiveLift,
): boolean {
  return entries.some((entry) => athletePendingOnPhase(entry, platform, lift));
}

/**
 * Phase courante de la séance.
 * Pause démarrée via `pauseEndsAt` (null = à démarrer dès que les arrachés sont finis).
 */
export function resolveSessionPhase(
  entries: CallingEntry[],
  pauseEndsAt: Date | string | null | undefined,
  now: Date = new Date(),
): SessionPhase {
  const pauseAt =
    typeof pauseEndsAt === "string"
      ? new Date(pauseEndsAt)
      : (pauseEndsAt ?? null);

  if (phaseHasPendingWork(entries, "women", "snatch")) {
    return {
      kind: "lift",
      platform: "women",
      lift: "snatch",
      key: phaseKeyFor("women", "snatch"),
    };
  }
  if (phaseHasPendingWork(entries, "men", "snatch")) {
    return {
      kind: "lift",
      platform: "men",
      lift: "snatch",
      key: phaseKeyFor("men", "snatch"),
    };
  }

  const womenCj = phaseHasPendingWork(entries, "women", "cleanJerk");
  const menCj = phaseHasPendingWork(entries, "men", "cleanJerk");

  if (womenCj || menCj) {
    if (!pauseAt) {
      return {
        kind: "pause",
        key: "pause",
        endsAt: null,
        remainingSeconds: SESSION_PAUSE_SECONDS,
      };
    }
    const remainingSeconds = Math.max(
      0,
      Math.ceil((pauseAt.getTime() - now.getTime()) / 1000),
    );
    if (remainingSeconds > 0) {
      return {
        kind: "pause",
        key: "pause",
        endsAt: pauseAt,
        remainingSeconds,
      };
    }
    if (womenCj) {
      return {
        kind: "lift",
        platform: "women",
        lift: "cleanJerk",
        key: phaseKeyFor("women", "cleanJerk"),
      };
    }
    return {
      kind: "lift",
      platform: "men",
      lift: "cleanJerk",
      key: phaseKeyFor("men", "cleanJerk"),
    };
  }

  return { kind: "done", key: "done" };
}

export function filterCandidatesForPhase(
  candidates: CallingCandidate[],
  phase: SessionPhase,
): CallingCandidate[] {
  if (phase.kind !== "lift") return [];
  return candidates.filter(
    (item) => item.platform === phase.platform && item.lift === phase.lift,
  );
}

export function listPhaseCallingQueue(
  entries: CallingEntry[],
  pauseEndsAt: Date | string | null | undefined,
  now?: Date,
): {
  phase: SessionPhase;
  queue: CallingCandidate[];
} {
  const phase = resolveSessionPhase(entries, pauseEndsAt, now);
  const queue = sortCallingOrder(
    filterCandidatesForPhase(listCallingCandidates(entries), phase),
  );
  return { phase, queue };
}

/** Prochain athlète de la phase courante (ou null si pause / fin). */
export function pickNextLifter(
  entries: CallingEntry[],
  pauseEndsAt?: Date | string | null,
): CallingCandidate | null {
  const { queue } = listPhaseCallingQueue(entries, pauseEndsAt ?? null);
  return queue[0] ?? null;
}
