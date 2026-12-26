import { describe, expect, it } from "vitest";
import type { CallingEntry } from "@/lib/competitions/calling-order";
import {
  listPhaseCallingQueue,
  pickNextLifter,
  resolveSessionPhase,
} from "@/lib/competitions/session-phase";
import { inferBarPlatform } from "@/lib/competitions/plate-loading";

function entry(
  overrides: Partial<CallingEntry> & {
    id: string;
    name: string;
    category: string;
    snatch1: number;
    cleanJerk1: number;
  },
): CallingEntry {
  const { name, ...rest } = overrides;
  return {
    lotNumber: 1,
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

describe("parcours mixte FFHM (logique table de marque)", () => {
  const woman = entry({
    id: "f",
    name: "Léa",
    category: "F -64 kg",
    lotNumber: 2,
    snatch1: 55,
    cleanJerk1: 70,
  });
  const man = entry({
    id: "m",
    name: "Max",
    category: "H -81 kg",
    lotNumber: 1,
    snatch1: 80,
    cleanJerk1: 100,
  });

  it("détecte les plateaux depuis les catégories club", () => {
    expect(inferBarPlatform(woman.category)).toBe("women");
    expect(inferBarPlatform(man.category)).toBe("men");
  });

  it("enchaîne F snatch → H snatch → pause → F EJ → H EJ sans file vide bloquante", () => {
    let athletes = [woman, man];

    expect(pickNextLifter(athletes, null)?.entryId).toBe("f");

    athletes = [
      {
        ...woman,
        snatch1Ok: true,
        snatch2: 58,
        snatch2Ok: true,
        snatch3: 60,
        snatch3Ok: false,
      },
      man,
    ];

    const menSnatch = resolveSessionPhase(athletes, null);
    expect(menSnatch).toMatchObject({
      kind: "lift",
      platform: "men",
      lift: "snatch",
    });
    expect(listPhaseCallingQueue(athletes, null).queue.length).toBeGreaterThan(0);
    expect(pickNextLifter(athletes, null)?.entryId).toBe("m");

    athletes = [
      athletes[0],
      {
        ...man,
        snatch1Ok: true,
        snatch2: 83,
        snatch2Ok: true,
        snatch3: 85,
        snatch3Ok: true,
      },
    ];

    const pause = resolveSessionPhase(athletes, null);
    expect(pause.kind).toBe("pause");

    const cjWomen = resolveSessionPhase(athletes, new Date(Date.now() - 1000));
    expect(cjWomen).toMatchObject({
      kind: "lift",
      platform: "women",
      lift: "cleanJerk",
    });
    expect(pickNextLifter(athletes, new Date(Date.now() - 1000))?.entryId).toBe(
      "f",
    );
  });
});