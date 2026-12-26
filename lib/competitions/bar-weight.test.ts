import { describe, expect, it } from "vitest";
import { computeMinNextWeight } from "@/lib/competitions/bar-weight";

describe("computeMinNextWeight", () => {
  it("impose +1 kg après un bon", () => {
    expect(
      computeMinNextWeight({
        barFloorKg: 50,
        previousWeight: 60,
        previousOk: true,
      }),
    ).toBe(61);
  });

  it("autorise la même charge après un nul", () => {
    expect(
      computeMinNextWeight({
        barFloorKg: 50,
        previousWeight: 60,
        previousOk: false,
      }),
    ).toBe(60);
  });

  it("respecte le plancher rising bar de la phase", () => {
    expect(
      computeMinNextWeight({
        barFloorKg: 65,
        previousWeight: 60,
        previousOk: false,
      }),
    ).toBe(65);
  });
});