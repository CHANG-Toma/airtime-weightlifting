/**
 * Estimation simple du prochain total (prépare le modèle IA US / KPI ≤ 5 %).
 * Heuristique: total actuel × 1.02 si activité récente, sinon total actuel.
 * Le coach / athlète voit une estimation, jamais une décision automatique.
 */
export function estimateNextTotal(input: {
  currentTotal: number | null;
  sessionsLast30Days: number;
}): { estimateKg: number | null; method: string } {
  if (input.currentTotal == null) {
    return { estimateKg: null, method: "Pas assez de records" };
  }

  const factor = input.sessionsLast30Days >= 4 ? 1.02 : 1.0;
  const estimateKg = Math.round(input.currentTotal * factor);

  return {
    estimateKg,
    method:
      factor > 1
        ? "Heuristique +2 % (activité récente). Prototype avant modèle FFHM."
        : "Heuristique = total actuel. Prototype avant modèle FFHM.",
  };
}

/** US-10: charges recommandées en % du record. */
export function recommendLoads(recordKg: number | null) {
  if (recordKg == null) return [];
  return [
    { pct: 70, weightKg: Math.round(recordKg * 0.7) },
    { pct: 80, weightKg: Math.round(recordKg * 0.8) },
    { pct: 90, weightKg: Math.round(recordKg * 0.9) },
  ];
}

export function roundHalfKg(value: number) {
  return Math.round(value * 2) / 2;
}

/** Préremplissage barres annoncées depuis le total d'engagement. */
export function suggestAnnouncedBars(declaredTotal: number | null) {
  if (declaredTotal == null || declaredTotal <= 0) {
    return {
      snatch1: null,
      snatch2: null,
      snatch3: null,
      cleanJerk1: null,
      cleanJerk2: null,
      cleanJerk3: null,
    };
  }

  return {
    snatch1: roundHalfKg(declaredTotal * 0.42),
    snatch2: roundHalfKg(declaredTotal * 0.44),
    snatch3: roundHalfKg(declaredTotal * 0.46),
    cleanJerk1: roundHalfKg(declaredTotal * 0.52),
    cleanJerk2: roundHalfKg(declaredTotal * 0.54),
    cleanJerk3: roundHalfKg(declaredTotal * 0.56),
  };
}

export function bestSuccessfulAttempt(attempts: Array<number | null | undefined>) {
  const ok = attempts.filter((v): v is number => typeof v === "number" && v > 0);
  if (ok.length === 0) return null;
  return Math.max(...ok);
}

/** Ne compte que les barres avec succès explicite (Ok === true). */
export function successfulWeights(
  weights: Array<number | null | undefined>,
  oks: Array<boolean | null | undefined>,
) {
  return weights.map((weight, index) =>
    oks[index] === true && typeof weight === "number" && weight > 0
      ? weight
      : null,
  );
}

export function computeCompetitionTotal(
  snatchAttempts: Array<number | null | undefined>,
  cleanJerkAttempts: Array<number | null | undefined>,
  snatchOks?: Array<boolean | null | undefined>,
  cleanJerkOks?: Array<boolean | null | undefined>,
) {
  const snatchWeights =
    snatchOks != null
      ? successfulWeights(snatchAttempts, snatchOks)
      : snatchAttempts;
  const cjWeights =
    cleanJerkOks != null
      ? successfulWeights(cleanJerkAttempts, cleanJerkOks)
      : cleanJerkAttempts;

  const snatch = bestSuccessfulAttempt(snatchWeights);
  const cleanJerk = bestSuccessfulAttempt(cjWeights);
  if (snatch == null || cleanJerk == null) return null;
  return snatch + cleanJerk;
}

export function bestLiftFromAttempts(
  weights: Array<number | null | undefined>,
  oks: Array<boolean | null | undefined>,
) {
  return bestSuccessfulAttempt(successfulWeights(weights, oks));
}
