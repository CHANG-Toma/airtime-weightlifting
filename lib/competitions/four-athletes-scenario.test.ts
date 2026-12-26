import { describe, expect, it } from "vitest";
import type { CallingCandidate, CallingEntry } from "@/lib/competitions/calling-order";
import { sortCallingOrder } from "@/lib/competitions/calling-order";
import { applyAttemptDecision } from "@/lib/competitions/apply-attempt";
import { attemptBar } from "@/lib/competitions/live-attempt";
import { pickNextLifter, resolveSessionPhase } from "@/lib/competitions/session-phase";
import { isBackToBackCalling } from "@/lib/competitions/session-phase";
import { attemptClockDuration } from "@/lib/competitions/attempt-clock";
import { prisma } from "@/lib/db";

function entry(
  overrides: Partial<CallingEntry> & {
    id: string;
    name: string;
    category: string;
    snatch1: number;
    cleanJerk1: number;
    lotNumber: number;
  },
): CallingEntry {
  const { name, ...rest } = overrides;
  return {
    progression: 0,
    present: true,
    status: "REGISTERED",
    snatch2: null,
    snatch3: null,
    cleanJerk2: null,
    cleanJerk3: null,
    snatch1Ok: null,
    snatch2Ok: null,
    snatch3Ok: null,
    cleanJerk1Ok: null,
    cleanJerk2Ok: null,
    cleanJerk3Ok: null,
    user: { name },
    ...rest,
  };
}

const f1 = entry({
  id: "f1",
  name: "Léa",
  category: "59kg",
  lotNumber: 2,
  snatch1: 55,
  cleanJerk1: 70,
});
const f2 = entry({
  id: "f2",
  name: "Camille",
  category: "64kg",
  lotNumber: 4,
  snatch1: 52,
  cleanJerk1: 68,
});
const m1 = entry({
  id: "m1",
  name: "Max",
  category: "81kg",
  lotNumber: 1,
  snatch1: 80,
  cleanJerk1: 100,
});
const m2 = entry({
  id: "m2",
  name: "Julien",
  category: "73kg",
  lotNumber: 3,
  snatch1: 78,
  cleanJerk1: 95,
});

function judgeSnatch(entryId: string, athletes: CallingEntry[], attempt: 1 | 2 | 3, success: boolean) {
  const idx = athletes.findIndex((a) => a.id === entryId);
  const okKey = `snatch${attempt}Ok` as const;
  const weightKey = `snatch${attempt}` as const;
  const current = athletes[idx];
  const weight = current[weightKey] as number;
  const next: CallingEntry = { ...current, [okKey]: success };
  if (attempt < 3 && Number.isFinite(weight)) {
    const nextWeight = success ? weight + 1 : weight;
    const nextField = `snatch${attempt + 1}` as "snatch2" | "snatch3";
    const declared = current[nextField];
    if (declared == null || declared + 1e-9 < nextWeight) {
      next[nextField] = nextWeight;
    }
  }
  athletes[idx] = next;
}

describe("scénario intégration 4 athlètes (2 F, 2 H)", () => {
  it("phase arraché femmes : 6 essais avant les hommes", () => {
    const athletes = [f1, f2, m1, m2];
    const lifts: CallingCandidate[] = [];

    for (let i = 0; i < 6; i++) {
      const phase = resolveSessionPhase(athletes, null);
      expect(phase).toMatchObject({
        kind: "lift",
        platform: "women",
        lift: "snatch",
      });
      const next = pickNextLifter(athletes, null);
      expect(next).not.toBeNull();
      lifts.push(next!);
      judgeSnatch(next!.entryId, athletes, next!.attempt, i % 2 === 0);
    }

    expect(resolveSessionPhase(athletes, null)).toMatchObject({
      platform: "men",
      lift: "snatch",
    });
    expect(lifts.filter((l) => l.platform === "women")).toHaveLength(6);
  });

  it("ordre IWF : charge → essai → progression → lot", () => {
    const candidates = sortCallingOrder([
      {
        entryId: "a",
        name: "A",
        lift: "snatch",
        attempt: 2,
        weight: 60,
        lotNumber: 1,
        progression: 5,
        category: "81kg",
        platform: "men",
      },
      {
        entryId: "b",
        name: "B",
        lift: "snatch",
        attempt: 1,
        weight: 60,
        lotNumber: 2,
        progression: 0,
        category: "73kg",
        platform: "men",
      },
    ]);
    expect(candidates[0]?.entryId).toBe("b");
  });

  it("chrono 120 s si même athlète à la suite", () => {
    expect(
      attemptClockDuration({
        sameAthleteBackToBack: isBackToBackCalling({
          liveEntryId: "a",
          lastCalledEntryId: "a",
        }),
      }),
    ).toBe(120);
    expect(
      attemptClockDuration({
        sameAthleteBackToBack: false,
      }),
    ).toBe(60);
  });
});

describe("applyAttemptDecision (base de données)", () => {
  it.skipIf(!process.env.DATABASE_URL)("pré-remplit snatch2 après bon snatch1", async () => {
    const competition = await prisma.competition.create({
      data: {
        name: "Test unitaire essais",
        date: new Date(),
        location: "Test",
      },
    });
    const user = await prisma.user.findFirst({ where: { role: "ADHERENT" } });
    if (!user) return;

    const row = await prisma.competitionEntry.create({
      data: {
        competitionId: competition.id,
        userId: user.id,
        category: "59kg",
        declaredTotal: 100,
        present: true,
        snatch1: 50,
      },
    });

    await applyAttemptDecision({
      entryId: row.id,
      lift: "snatch",
      attempt: 1,
      success: true,
    });

    const updated = await prisma.competitionEntry.findUnique({
      where: { id: row.id },
    });
    expect(updated?.snatch2).toBe(51);
    expect(attemptBar(updated!, "snatch", 2).weight).toBe(51);

    await prisma.competition.delete({ where: { id: competition.id } });
  });
});