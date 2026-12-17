import { describe, expect, it } from "vitest";
import {
  getCompetitionEligibilityIssues,
  isEntryDeadlinePassed,
} from "@/lib/competitions/eligibility";

describe("getCompetitionEligibilityIssues", () => {
  const day = new Date("2026-06-15T12:00:00Z");

  it("requires valid licence, health, paid membership", () => {
    expect(
      getCompetitionEligibilityIssues(
        {
          ffhmLicence: "FFHM-78-1001",
          healthAttestationExpiresAt: new Date("2026-12-01"),
          membershipExpiresAt: new Date("2026-12-01"),
          membershipPaid: true,
        },
        day,
      ),
    ).toEqual([]);
  });

  it("flags unpaid membership even if date is valid", () => {
    expect(
      getCompetitionEligibilityIssues(
        {
          ffhmLicence: "FFHM-78-1001",
          healthAttestationExpiresAt: new Date("2026-12-01"),
          membershipExpiresAt: new Date("2026-12-01"),
          membershipPaid: false,
        },
        day,
      ),
    ).toContain("membershipUnpaid");
  });

  it("rejects fake licence strings", () => {
    expect(
      getCompetitionEligibilityIssues(
        {
          ffhmLicence: "x",
          healthAttestationExpiresAt: new Date("2026-12-01"),
          membershipExpiresAt: new Date("2026-12-01"),
          membershipPaid: true,
        },
        day,
      ),
    ).toContain("licence");
  });
});

describe("isEntryDeadlinePassed", () => {
  it("is false when no deadline", () => {
    expect(isEntryDeadlinePassed(null)).toBe(false);
  });

  it("compares calendar days", () => {
    expect(
      isEntryDeadlinePassed(
        new Date("2026-06-10"),
        new Date("2026-06-11"),
      ),
    ).toBe(true);
    expect(
      isEntryDeadlinePassed(
        new Date("2026-06-10"),
        new Date("2026-06-10"),
      ),
    ).toBe(false);
  });
});
