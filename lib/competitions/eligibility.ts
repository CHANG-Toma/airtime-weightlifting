import { formatDateFr, toDateInputValue } from "@/lib/validation/forms";

export type EligibilityIssue = "licence" | "health" | "membership";

export type EligibilityProfile = {
  ffhmLicence?: string | null;
  healthAttestationExpiresAt?: Date | null;
  membershipExpiresAt?: Date | null;
};

export const eligibilityIssueLabels: Record<EligibilityIssue, string> = {
  licence: "licence FFHM",
  health: "attestation santé",
  membership: "cotisation",
};

/** Compare des jours calendaires (YYYY-MM-DD), sans piège de fuseau. */
function dayKey(value: Date) {
  return toDateInputValue(value);
}

export function getCompetitionEligibilityIssues(
  profile: EligibilityProfile | null | undefined,
  onDate: Date = new Date(),
): EligibilityIssue[] {
  const issues: EligibilityIssue[] = [];
  const day = dayKey(onDate);

  if (!profile?.ffhmLicence) {
    issues.push("licence");
  }

  if (
    !profile?.healthAttestationExpiresAt ||
    dayKey(profile.healthAttestationExpiresAt) < day
  ) {
    issues.push("health");
  }

  if (
    !profile?.membershipExpiresAt ||
    dayKey(profile.membershipExpiresAt) < day
  ) {
    issues.push("membership");
  }

  return issues;
}

function formatDay(value: Date) {
  return formatDateFr(value);
}

/** Message coach : quoi manque + jusqu’à quelle date pour la compétition. */
export function formatEligibilityBlockMessage(
  issues: EligibilityIssue[],
  competitionDate: Date,
  profile?: EligibilityProfile | null,
): string {
  if (issues.length === 0) return "";

  const parts = issues.map((issue) => {
    if (issue === "health") {
      if (!profile?.healthAttestationExpiresAt) {
        return "attestation santé manquante";
      }
      return `santé expire le ${formatDay(profile.healthAttestationExpiresAt)}`;
    }
    if (issue === "membership") {
      if (!profile?.membershipExpiresAt) {
        return "cotisation manquante";
      }
      return `cotisation expire le ${formatDay(profile.membershipExpiresAt)}`;
    }
    return "licence FFHM manquante";
  });

  return `Inscription bloquée (${formatDay(competitionDate)}) : ${parts.join(", ")}. Mets à jour la fiche adhérent.`;
}

/** Texte court pour l’UI coach (avant submit). */
export function formatEligibilityHint(
  issues: EligibilityIssue[],
  competitionDate: Date,
  profile?: EligibilityProfile | null,
): string {
  if (issues.length === 0) return "";
  return formatEligibilityBlockMessage(issues, competitionDate, profile);
}
