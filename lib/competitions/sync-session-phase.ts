import type { CallingEntry } from "@/lib/competitions/calling-order";
import { isResultHoldActive } from "@/lib/competitions/result-hold";
import {
  resolveSessionPhase,
  SESSION_PAUSE_SECONDS,
} from "@/lib/competitions/session-phase";
import { prisma } from "@/lib/db";

type PhaseSyncResult = {
  phase: ReturnType<typeof resolveSessionPhase>;
  pauseEndsAt: Date | null;
  phaseKey: string;
  barFloorReset: boolean;
};

/**
 * Aligne la compétition sur la phase dérivée :
 * démarre la pause 10 min, mémorise la clé, reset rising bar à chaque nouvelle phase.
 */
export async function syncCompetitionSessionPhase(
  competitionId: string,
  entries: CallingEntry[],
): Promise<PhaseSyncResult> {
  const competition = await prisma.competition.findUnique({
    where: { id: competitionId },
    select: {
      sessionPauseEndsAt: true,
      sessionPhaseKey: true,
      liveEntryId: true,
      liveClockStartedAt: true,
      resultHoldUntil: true,
    },
  });
  if (!competition) {
    return {
      phase: { kind: "done", key: "done" },
      pauseEndsAt: null,
      phaseKey: "done",
      barFloorReset: false,
    };
  }

  let pauseEndsAt = competition.sessionPauseEndsAt;
  let phase = resolveSessionPhase(entries, pauseEndsAt);

  // Pendant l’affichage résultat, ne pas démarrer la pause ni virer l’athlète.
  if (isResultHoldActive(competition.resultHoldUntil)) {
    return {
      phase,
      pauseEndsAt,
      phaseKey: competition.sessionPhaseKey ?? phase.key,
      barFloorReset: false,
    };
  }

  const data: {
    sessionPauseEndsAt?: Date | null;
    sessionPhaseKey?: string;
    barFloorKg?: number | null;
    liveEntryId?: string | null;
    liveClockStartedAt?: Date | null;
    lastCalledEntryId?: string | null;
  } = {};
  let barFloorReset = false;

  if (phase.kind === "pause" && pauseEndsAt == null) {
    pauseEndsAt = new Date(Date.now() + SESSION_PAUSE_SECONDS * 1000);
    data.sessionPauseEndsAt = pauseEndsAt;
    data.barFloorKg = null;
    data.liveEntryId = null;
    data.liveClockStartedAt = null;
    barFloorReset = true;
    phase = resolveSessionPhase(entries, pauseEndsAt);
  }

  if (competition.sessionPhaseKey !== phase.key) {
    data.sessionPhaseKey = phase.key;
    if (phase.kind === "lift") {
      data.barFloorKg = null;
      barFloorReset = true;
    }
    data.lastCalledEntryId = null;
  }

  if (Object.keys(data).length > 0) {
    await prisma.competition.update({
      where: { id: competitionId },
      data,
    });
  }

  return {
    phase,
    pauseEndsAt,
    phaseKey: phase.key,
    barFloorReset,
  };
}
