/**
 * Parcours table de marque mixte (sans navigateur) : vérifie phases et appels.
 * Usage : npx tsx scripts/live-session-smoke.ts
 */
import { config } from "dotenv";
import { PrismaClient } from "@prisma/client";
import { applyAttemptDecision } from "@/lib/competitions/apply-attempt";
import type { CallingEntry } from "@/lib/competitions/calling-order";
import { clearExpiredResultHold } from "@/lib/competitions/clear-result-hold";
import {
  listPhaseCallingQueue,
  pickNextLifter,
  resolveSessionPhase,
} from "@/lib/competitions/session-phase";
import { syncCompetitionSessionPhase } from "@/lib/competitions/sync-session-phase";
import { isResultHoldActive } from "@/lib/competitions/result-hold";

config();

const prisma = new PrismaClient();

async function sleep(ms: number) {
  await new Promise((r) => setTimeout(r, ms));
}

async function loadEntries(competitionId: string): Promise<CallingEntry[]> {
  return prisma.competitionEntry.findMany({
    where: {
      competitionId,
      present: true,
      status: { in: ["REGISTERED", "COMPLETED"] },
    },
    include: { user: { select: { name: true } } },
    orderBy: [{ category: "asc" }, { lotNumber: "asc" }],
  }) as Promise<CallingEntry[]>;
}

async function callNext(competitionId: string) {
  await clearExpiredResultHold(competitionId);
  const competition = await prisma.competition.findUnique({
    where: { id: competitionId },
  });
  if (!competition) throw new Error("competition missing");

  if (isResultHoldActive(competition.resultHoldUntil)) return;

  if (competition.liveClockStartedAt && competition.liveEntryId) return;

  const entries = await loadEntries(competitionId);
  const synced = await syncCompetitionSessionPhase(competitionId, entries);
  if (synced.phase.kind !== "lift") return;

  const next = pickNextLifter(entries, synced.pauseEndsAt);
  if (!next) return;

  await prisma.competition.update({
    where: { id: competitionId },
    data: {
      liveEntryId: next.entryId,
      liveClockStartedAt: new Date(),
      barFloorKg: Math.max(competition.barFloorKg ?? 0, next.weight),
      resultHoldUntil: null,
      resultHoldLift: null,
      resultHoldAttempt: null,
      resultHoldSuccess: null,
      resultHoldWeight: null,
    },
  });
}

async function judgeCurrent(competitionId: string, success: boolean) {
  const competition = await prisma.competition.findUnique({
    where: { id: competitionId },
  });
  if (!competition?.liveEntryId) return;

  const entry = await prisma.competitionEntry.findUnique({
    where: { id: competition.liveEntryId },
  });
  if (!entry) return;

  const lift =
    entry.snatch1Ok == null && entry.snatch1 != null
      ? "snatch"
      : entry.snatch2Ok == null && entry.snatch2 != null
        ? "snatch"
        : entry.snatch3Ok == null && entry.snatch3 != null
          ? "snatch"
          : entry.cleanJerk1Ok == null && entry.cleanJerk1 != null
            ? "cleanJerk"
            : entry.cleanJerk2Ok == null && entry.cleanJerk2 != null
              ? "cleanJerk"
              : "cleanJerk";

  let attempt = 1 as 1 | 2 | 3;
  if (lift === "snatch") {
    if (entry.snatch1Ok == null) attempt = 1;
    else if (entry.snatch2Ok == null) attempt = 2;
    else attempt = 3;
  } else if (entry.cleanJerk1Ok == null) attempt = 1;
  else if (entry.cleanJerk2Ok == null) attempt = 2;
  else attempt = 3;

  await applyAttemptDecision({
    entryId: entry.id,
    lift,
    attempt,
    success,
  });
}

async function waitHoldClear(competitionId: string) {
  for (let i = 0; i < 20; i++) {
    await sleep(800);
    await clearExpiredResultHold(competitionId);
    const c = await prisma.competition.findUnique({
      where: { id: competitionId },
      select: { resultHoldUntil: true, liveEntryId: true },
    });
    if (!c?.resultHoldUntil && !c?.liveEntryId) return;
  }
  throw new Error("result hold timeout");
}

async function main() {
  const coach = await prisma.user.findFirst({ where: { role: "COACH" } });
  if (!coach) throw new Error("no coach in db");

  const comp = await prisma.competition.create({
    data: {
      name: "Smoke mixte local",
      date: new Date(),
      location: "VM test",
      entryDeadline: new Date(),
    },
  });

  const woman = await prisma.user.findFirst({
    where: { email: "camille@airtime.local" },
  });
  const man = await prisma.user.findFirst({
    where: { email: "maxime@airtime.local" },
  });
  if (!woman || !man) throw new Error("seed athletes missing");

  await prisma.competitionEntry.createMany({
    data: [
      {
        competitionId: comp.id,
        userId: woman.id,
        category: "F -64 kg",
        declaredTotal: 150,
        status: "REGISTERED",
        present: true,
        lotNumber: 2,
        snatch1: 52,
        snatch2: 55,
        snatch3: 57,
        cleanJerk1: 65,
        cleanJerk2: 68,
        cleanJerk3: 70,
      },
      {
        competitionId: comp.id,
        userId: man.id,
        category: "H -81 kg",
        declaredTotal: 200,
        status: "REGISTERED",
        present: true,
        lotNumber: 1,
        snatch1: 90,
        snatch2: 93,
        snatch3: 95,
        cleanJerk1: 110,
        cleanJerk2: 113,
        cleanJerk3: 115,
      },
    ],
  });

  const phasesSeen: string[] = [];

  const recordPhase = async () => {
    const entries = await loadEntries(comp.id);
    const synced = await syncCompetitionSessionPhase(comp.id, entries);
    const { phase, queue } = listPhaseCallingQueue(entries, synced.pauseEndsAt);
    const key =
      phase.kind === "lift"
        ? `${phase.platform}:${phase.lift}`
        : phase.kind;
    if (phasesSeen[phasesSeen.length - 1] !== key) phasesSeen.push(key);
    return { phase, queue };
  };

  let { phase } = await recordPhase();
  if (phase.kind !== "lift" || phase.platform !== "women") {
    throw new Error(`expected women snatch start, got ${JSON.stringify(phase)}`);
  }

  // Femme : 3 essais arraché
  for (let i = 0; i < 3; i++) {
    await callNext(comp.id);
    await judgeCurrent(comp.id, i < 2);
    await waitHoldClear(comp.id);
    await recordPhase();
  }

  ({ phase } = await recordPhase());
  if (phase.kind !== "lift" || phase.platform !== "men" || phase.lift !== "snatch") {
    throw new Error(`expected men snatch after women, got ${JSON.stringify(phase)}`);
  }

  const menQueue = listPhaseCallingQueue(
    await loadEntries(comp.id),
    (await syncCompetitionSessionPhase(comp.id, await loadEntries(comp.id)))
      .pauseEndsAt,
  ).queue;
  if (menQueue.length === 0 || menQueue[0]?.entryId == null) {
    throw new Error("men snatch queue empty — plateau homme bloqué");
  }

  await callNext(comp.id);
  await judgeCurrent(comp.id, true);
  await waitHoldClear(comp.id);

  // Homme : finir arraché rapidement
  for (let i = 0; i < 2; i++) {
    await callNext(comp.id);
    await judgeCurrent(comp.id, true);
    await waitHoldClear(comp.id);
  }

  ({ phase } = await recordPhase());
  if (phase.kind !== "pause") {
    throw new Error(`expected pause before CJ, got ${JSON.stringify(phase)}`);
  }

  await prisma.competition.update({
    where: { id: comp.id },
    data: { sessionPauseEndsAt: new Date(0) },
  });
  await syncCompetitionSessionPhase(comp.id, await loadEntries(comp.id));

  ({ phase } = await recordPhase());
  if (phase.kind !== "lift" || phase.lift !== "cleanJerk" || phase.platform !== "women") {
    throw new Error(`expected women CJ, got ${JSON.stringify(phase)}`);
  }

  console.log("OK live-session-smoke", {
    competitionId: comp.id,
    phasesSeen,
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());