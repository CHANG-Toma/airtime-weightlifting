import { describe, expect, it } from "vitest";
import {
  listCallingCandidates,
  sortCallingOrder,
  type CallingEntry,
} from "@/lib/competitions/calling-order";

function entry(
  overrides: Partial<CallingEntry> & { id: string; user: { name: string } },
): CallingEntry {
  return {
    lotNumber: 1,
    progression: 0,
    present: true,
    status: "REGISTERED",
    category: "73kg",
    snatch1: 50,
    snatch2: null,
    snatch3: null,
    cleanJerk1: 70,
    cleanJerk2: null,
    cleanJerk3: null,
    snatch1Ok: null,
    snatch2Ok: null,
    snatch3Ok: null,
    cleanJerk1Ok: null,
    cleanJerk2Ok: null,
    cleanJerk3Ok: null,
    ...overrides,
  };
}

describe("sortCallingOrder (IWF 6.6.6)", () => {
  it("trie par poids, numéro d’essai, progression, lot", () => {
    const candidates = sortCallingOrder(
      listCallingCandidates([
        entry({
          id: "a",
          user: { name: "A" },
          lotNumber: 5,
          progression: 2,
          snatch1: 60,
          snatch1Ok: true,
          snatch2: 60,
          snatch2Ok: null,
        }),
        entry({
          id: "b",
          user: { name: "B" },
          lotNumber: 1,
          progression: 0,
          snatch1: 55,
        }),
        entry({
          id: "c",
          user: { name: "C" },
          lotNumber: 2,
          progression: 1,
          snatch1: 55,
          snatch1Ok: true,
          snatch2: 55,
          snatch2Ok: null,
        }),
      ]),
    );

    expect(candidates.map((c) => c.entryId)).toEqual(["b", "c", "a"]);
  });

  it("départage à poids et essai égaux par progression puis lot", () => {
    const sorted = sortCallingOrder(
      listCallingCandidates([
        entry({
          id: "late-lot",
          user: { name: "Late" },
          lotNumber: 9,
          progression: 1,
          snatch1: 50,
        }),
        entry({
          id: "early-lot",
          user: { name: "Early" },
          lotNumber: 2,
          progression: 0,
          snatch1: 50,
        }),
      ]),
    );
    expect(sorted[0]?.entryId).toBe("early-lot");
  });
});