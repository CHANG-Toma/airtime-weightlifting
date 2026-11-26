/** KPI SMART du rapport PFE §1.9 */
export const smartKpis = {
  adoption: {
    id: "adoption",
    label: "Adoption séances",
    detail: "% des haltéros avec ≥ 1 séance / semaine (cible 4 semaines)",
    targetPct: 80,
    deadline: "2027-04-30",
  },
  conversion: {
    id: "conversion",
    label: "Conversion box",
    detail: "Membres box ayant passé le test d'entrée",
    targetCount: 10,
    deadline: "2027-05-31",
  },
  prediction: {
    id: "prediction",
    label: "Prédiction total",
    detail: "Erreur abs. moyenne vs FFHM (cible ≤ 5 %)",
    targetErrorPct: 5,
    deadline: "2027-04-30",
  },
} as const;
