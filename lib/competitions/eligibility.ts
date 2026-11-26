import type { AthleteProfile } from "@prisma/client";

export type EligibilityIssue = "licence" | "health" | "membership";

export function getCompetitionEligibilityIssues(
  profile: AthleteProfile | null | undefined,
  onDate: Date = new Date(),
): EligibilityIssue[] {
  const issues: EligibilityIssue[] = [];
  const day = new Date(onDate);
  day.setHours(0, 0, 0, 0);

  if (!profile?.ffhmLicence) {
    issues.push("licence");
  }

  if (
    !profile?.healthAttestationExpiresAt ||
    profile.healthAttestationExpiresAt < day
  ) {
    issues.push("health");
  }

  if (!profile?.membershipExpiresAt || profile.membershipExpiresAt < day) {
    issues.push("membership");
  }

  return issues;
}
