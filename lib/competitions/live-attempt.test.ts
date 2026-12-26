import { describe, expect, it } from "vitest";
import type { CallingEntry } from "@/lib/competitions/calling-order";
import {
  athletePendingOnLift,
  inferredAttemptWeight,
  nextLiveAttempt,
} from "@/lib/competitions/live-attempt";

function athlete(
  overrides: Partial<CallingEntry> & { id: string; name: string; category: string },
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

describe("inferredAttemptWeight / 3 essais", () => {
  it("+1 kg après bon essai 1", () => {
    const entry = athlete({
      id: "a",
      name: "A",
      category: "59kg",
      snatch1Ok: true,
    });
    expect(inferredAttemptWeight(entry, "snatch", 2)).toBe(51);
  });

  it("même charge après nul essai 1", () => {
    const entry = athlete({
      id: "a",
      name: "A",
      category: "59kg",
      snatch1Ok: false,
    });
    expect(inferredAttemptWeight(entry, "snatch", 2)).toBe(50);
  });

  it("reste en lice sur le mouvement tant que les 3 essais ne sont pas jugés", () => {
    const entry = athlete({
      id: "a",
      name: "A",
      category: "59kg",
      snatch1Ok: true,
      snatch2: 52,
      snatch2Ok: false,
    });
    expect(athletePendingOnLift(entry, "snatch")).toBe(true);
    expect(nextLiveAttempt(entry)?.attempt).toBe(3);
    expect(inferredAttemptWeight(entry, "snatch", 3)).toBe(52);
  });
});