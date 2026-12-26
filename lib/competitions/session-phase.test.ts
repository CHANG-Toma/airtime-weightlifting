import { describe, expect, it } from "vitest";
import type { CallingEntry } from "@/lib/competitions/calling-order";
import {
  listPhaseCallingQueue,
  pickNextLifter,
  resolveSessionPhase,
} from "@/lib/competitions/session-phase";

function athlete(
  overrides: Partial<CallingEntry> & {
    id: string;
    name: string;
    category: string;
  },
): CallingEntry {
  const { name, ...rest } = overrides;
  return {
    lotNumber: 1,
    progression: 0,
    present: true,
    status: "REGISTERED",
    snatch1: 50,
    snatch2: null,
    snatch3: null,
    cleanJerk1: 60,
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

describe("resolveSessionPhase / ordre plateau mixte", () => {
  const woman = athlete({
    id: "f1",
    name: "Léa",
    category: "59kg",
    lotNumber: 2,
  });
  const man = athlete({
    id: "m1",
    name: "Max",
    category: "81kg",
    lotNumber: 1,
  });

  it("phase 1 : arraché femmes avant arraché hommes", () => {
    const phase = resolveSessionPhase([woman, man], null);
    expect(phase).toMatchObject({
      kind: "lift",
      platform: "women",
      lift: "snatch",
    });

    const next = pickNextLifter([woman, man], null);
    expect(next?.entryId).toBe("f1");
    expect(next?.lift).toBe("snatch");
  });

  it("reste en arraché femmes tant que les 3 essais ne sont pas jugés", () => {
    const womanAfterSnatch1 = {
      ...woman,
      snatch1: 50,
      snatch1Ok: true,
      snatch2: 51,
      snatch3: null,
    };
    const phase = resolveSessionPhase([womanAfterSnatch1, man], null);
    expect(phase).toMatchObject({
      kind: "lift",
      platform: "women",
      lift: "snatch",
    });
    const queue = listPhaseCallingQueue([womanAfterSnatch1, man], null).queue;
    expect(queue[0]?.entryId).toBe("f1");
    expect(queue[0]?.attempt).toBe(2);
  });

  it("n’appelle pas les hommes tant que l’arraché femmes n’est pas fini", () => {
    const womanSnatchDone = {
      ...woman,
      snatch1: 50,
      snatch2: 52,
      snatch3: 54,
      snatch1Ok: true,
      snatch2Ok: true,
      snatch3Ok: false,
    };
    const phase = resolveSessionPhase([womanSnatchDone, man], null);
    expect(phase).toMatchObject({
      kind: "lift",
      platform: "men",
      lift: "snatch",
    });

    const queue = listPhaseCallingQueue([womanSnatchDone, man], null).queue;
    expect(queue.every((item) => item.platform === "men")).toBe(true);
    expect(queue[0]?.entryId).toBe("m1");
  });

  it("compétition 100 % femmes : saute les phases hommes", () => {
    const onlyWomen = resolveSessionPhase([woman], null);
    expect(onlyWomen).toMatchObject({
      platform: "women",
      lift: "snatch",
    });

    const womenSnatchDone = {
      ...woman,
      snatch1: 50,
      snatch1Ok: true,
      snatch2: 50,
      snatch2Ok: true,
      snatch3: 50,
      snatch3Ok: true,
    };
    const pause = resolveSessionPhase([womenSnatchDone], null);
    expect(pause.kind).toBe("pause");

    const afterPause = resolveSessionPhase(
      [womenSnatchDone],
      new Date(Date.now() - 1000),
    );
    expect(afterPause).toMatchObject({
      kind: "lift",
      platform: "women",
      lift: "cleanJerk",
    });
  });

  it("compétition 100 % hommes : saute arraché femmes", () => {
    const phase = resolveSessionPhase([man], null);
    expect(phase).toMatchObject({
      platform: "men",
      lift: "snatch",
    });
  });

  it("enchaîne F snatch → H snatch → pause → F EJ → H EJ", () => {
    const womanDoneSnatch = {
      ...woman,
      snatch1: 50,
      snatch1Ok: true,
      snatch2: 50,
      snatch2Ok: true,
      snatch3: 50,
      snatch3Ok: true,
    };
    const manDoneSnatch = {
      ...man,
      snatch1: 80,
      snatch1Ok: true,
      snatch2: 80,
      snatch2Ok: true,
      snatch3: 80,
      snatch3Ok: true,
    };

    expect(
      resolveSessionPhase([womanDoneSnatch, man], null).kind,
    ).toBe("lift");
    expect(resolveSessionPhase([womanDoneSnatch, manDoneSnatch], null).kind).toBe(
      "pause",
    );

    const cjPhase = resolveSessionPhase(
      [womanDoneSnatch, manDoneSnatch],
      new Date(Date.now() - 1000),
    );
    expect(cjPhase).toMatchObject({
      kind: "lift",
      platform: "women",
      lift: "cleanJerk",
    });
  });
});

describe("barre montante dans une phase", () => {
  it("intercale deux hommes selon les charges croissantes", () => {
    const a = athlete({
      id: "a",
      name: "A",
      category: "73kg",
      snatch1: 60,
      lotNumber: 1,
    });
    const b = athlete({
      id: "b",
      name: "B",
      category: "81kg",
      snatch1: 55,
      lotNumber: 2,
    });
    const manDoneSnatch = {
      ...athlete({
        id: "f-done",
        name: "F",
        category: "59kg",
        snatch1: 40,
        snatch1Ok: true,
        snatch2: 40,
        snatch2Ok: true,
        snatch3: 40,
        snatch3Ok: true,
      }),
    };

    const queue = listPhaseCallingQueue([manDoneSnatch, b, a], null).queue;
    expect(queue.map((c) => c.entryId)).toEqual(["b", "a"]);
  });
});