import { Exercise } from "@prisma/client";
import { exerciseLabels } from "@/lib/data/dashboard";

/** Jours sans nouveau record = stagnation (rapport PFE: 8 semaines). */
export const STAGNATION_DAYS = 56;

export type LiftMarks = {
  snatch: number | null;
  cleanAndJerk: number | null;
  frontSquat: number | null;
  backSquat: number | null;
  total: number | null;
};

export type CompetenceInsight = {
  id: string;
  kind: "strength" | "focus" | "info";
  title: string;
  detail: string;
};

export type CompetenceProfile = {
  lifts: LiftMarks;
  ratios: {
    snatchToCj: number | null;
    frontSquatToCj: number | null;
    backSquatToCj: number | null;
  };
  insights: CompetenceInsight[];
  /** Emplacement prévu pour le conseil IA (US-10). */
  aiReady: {
    status: "planned";
    message: string;
  };
};

function ratio(a: number | null, b: number | null) {
  if (a == null || b == null || b === 0) return null;
  return Math.round((a / b) * 100) / 100;
}

function daysSince(date: Date | null | undefined) {
  if (!date) return null;
  return Math.floor((Date.now() - date.getTime()) / (24 * 60 * 60 * 1000));
}

export function buildLiftMarks(
  records: { exercise: Exercise; weightKg: number }[],
): LiftMarks {
  const best = (exercise: Exercise) => {
    const matches = records.filter((r) => r.exercise === exercise);
    if (matches.length === 0) return null;
    return Math.max(...matches.map((r) => r.weightKg));
  };

  const snatch = best(Exercise.SNATCH);
  const cleanAndJerk = best(Exercise.CLEAN_AND_JERK);

  return {
    snatch,
    cleanAndJerk,
    frontSquat: best(Exercise.FRONT_SQUAT),
    backSquat: best(Exercise.BACK_SQUAT),
    total:
      snatch != null && cleanAndJerk != null ? snatch + cleanAndJerk : null,
  };
}

/**
 * Analyse heuristique des compétences (règles métier).
 * Plus tard: remplacée / enrichie par un modèle IA validé par le coach (US-10).
 */
export function analyzeCompetence(input: {
  records: {
    exercise: Exercise;
    weightKg: number;
    achievedAt: Date;
  }[];
  sessionsLast30Days: number;
}): CompetenceProfile {
  const lifts = buildLiftMarks(input.records);
  const ratios = {
    snatchToCj: ratio(lifts.snatch, lifts.cleanAndJerk),
    frontSquatToCj: ratio(lifts.frontSquat, lifts.cleanAndJerk),
    backSquatToCj: ratio(lifts.backSquat, lifts.cleanAndJerk),
  };

  const insights: CompetenceInsight[] = [];

  if (ratios.snatchToCj != null) {
    if (ratios.snatchToCj >= 0.8) {
      insights.push({
        id: "snatch-strong",
        kind: "strength",
        title: "Arraché solide",
        detail: `Ratio arraché / épaulé-jeté à ${(ratios.snatchToCj * 100).toFixed(0)} % (repère ~78-82 %).`,
      });
    } else if (ratios.snatchToCj < 0.75) {
      insights.push({
        id: "snatch-focus",
        kind: "focus",
        title: "Travailler l'arraché",
        detail: `Ratio à ${(ratios.snatchToCj * 100).toFixed(0)} %. Souvent le mouvement à prioriser pour monter le total.`,
      });
    } else {
      insights.push({
        id: "snatch-balanced",
        kind: "info",
        title: "Équilibre olympique",
        detail: `Ratio arraché / EJ à ${(ratios.snatchToCj * 100).toFixed(0)} %, dans la zone attendue.`,
      });
    }
  }

  if (ratios.backSquatToCj != null) {
    if (ratios.backSquatToCj < 1.25) {
      insights.push({
        id: "squat-focus",
        kind: "focus",
        title: "Renforcer le squat",
        detail: `Squat arrière à ${(ratios.backSquatToCj * 100).toFixed(0)} % de l'EJ. Une base force plus haute aide souvent le jeté.`,
      });
    } else if (ratios.backSquatToCj >= 1.4) {
      insights.push({
        id: "squat-strong",
        kind: "strength",
        title: "Bonne base force",
        detail: `Squat arrière à ${(ratios.backSquatToCj * 100).toFixed(0)} % de l'EJ.`,
      });
    }
  }

  if (lifts.frontSquat == null && lifts.cleanAndJerk != null) {
    insights.push({
      id: "front-missing",
      kind: "info",
      title: "Squat avant manquant",
      detail: "Pas de record de squat avant. Utile pour suivre la réception de l'épaulé.",
    });
  }

  const latestByExercise = new Map<Exercise, Date>();
  for (const record of input.records) {
    const current = latestByExercise.get(record.exercise);
    if (!current || record.achievedAt > current) {
      latestByExercise.set(record.exercise, record.achievedAt);
    }
  }

  for (const exercise of [
    Exercise.SNATCH,
    Exercise.CLEAN_AND_JERK,
  ] as const) {
    const last = latestByExercise.get(exercise);
    const age = daysSince(last);
    if (age != null && age >= STAGNATION_DAYS) {
      insights.push({
        id: `stagnation-${exercise}`,
        kind: "focus",
        title: `Stagnation ${exerciseLabels[exercise].toLowerCase()}`,
        detail: `Pas de nouveau record depuis ${Math.floor(age / 7)} semaines (seuil PFE: 8 semaines).`,
      });
    }
  }

  if (input.sessionsLast30Days >= 8) {
    insights.push({
      id: "volume-ok",
      kind: "strength",
      title: "Assiduité récente",
      detail: `${input.sessionsLast30Days} séances sur 30 jours.`,
    });
  } else if (input.sessionsLast30Days <= 2) {
    insights.push({
      id: "volume-low",
      kind: "focus",
      title: "Peu de séances récentes",
      detail: `${input.sessionsLast30Days} séance(s) sur 30 jours. La régularité compte pour le total.`,
    });
  }

  if (insights.length === 0) {
    insights.push({
      id: "need-data",
      kind: "info",
      title: "Pas assez de données",
      detail: "Ajoute des records et des séances pour affiner le profil.",
    });
  }

  return {
    lifts,
    ratios,
    insights,
    aiReady: {
      status: "planned",
      message:
        "Charges en % du record ci-dessous (US-10). Modèle FFHM ensuite. Le coach valide toujours.",
    },
  };
}
