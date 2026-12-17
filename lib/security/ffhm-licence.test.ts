import { describe, expect, it } from "vitest";
import {
  isValidFfhmLicence,
  normalizeFfhmLicence,
} from "@/lib/security/ffhm-licence";

describe("isValidFfhmLicence", () => {
  it("accepts seed-like licences", () => {
    expect(isValidFfhmLicence("FFHM-78-1001")).toBe(true);
  });

  it("rejects empty or short values", () => {
    expect(isValidFfhmLicence("")).toBe(false);
    expect(isValidFfhmLicence("abc")).toBe(false);
    expect(isValidFfhmLicence("ABCDEF")).toBe(false);
  });
});

describe("normalizeFfhmLicence", () => {
  it("trims and maps blank to null", () => {
    expect(normalizeFfhmLicence("  FFHM-78-1001  ")).toBe("FFHM-78-1001");
    expect(normalizeFfhmLicence("   ")).toBeNull();
  });
});
