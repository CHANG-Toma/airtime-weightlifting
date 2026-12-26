import { describe, expect, it } from "vitest";
import { inferBarPlatform } from "@/lib/competitions/plate-loading";

describe("inferBarPlatform", () => {
  it("lit le sexe dans la catégorie", () => {
    expect(inferBarPlatform("F 64kg")).toBe("women");
    expect(inferBarPlatform("F -64 kg")).toBe("women");
    expect(inferBarPlatform("homme 81")).toBe("men");
    expect(inferBarPlatform("H -81 kg")).toBe("men");
    expect(inferBarPlatform("H 81")).toBe("men");
  });

  it("classe les poids non ambigus", () => {
    expect(inferBarPlatform("59kg")).toBe("women");
    expect(inferBarPlatform("96kg")).toBe("men");
  });
});