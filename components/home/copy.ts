import { site } from "@/lib/site";

export const heroCopy = {
  brand: "AirTime",
  product: "Weightlifting",
  eyebrow: "Club affilié FFHM, Bois-d'Arcy",
  support:
    "Gestion du club et suivi de performance : adhérents, séances, records, compétitions et conversion box. Le coach valide toujours.",
  primaryCta: { href: "/#plateforme", label: "Voir la plateforme" },
  secondaryCta: { href: site.boxUrl, label: "Site de la box", external: true },
} as const;

export const platformCopy = {
  eyebrow: "La plateforme",
  title: "Le suivi du club, sans tableurs éparpillés.",
  intro:
    "Licences, charges, cotisations et compétitions sont aujourd'hui dispersées. La plateforme les regroupe pour le club haltéro et la box.",
} as const;

export const platformPillars = [
  {
    title: "Séances",
    description:
      "Tu notes charges, séries et mouvements olympiques sur téléphone. L'historique reste dispo juste après.",
  },
  {
    title: "Records et progression",
    description:
      "Arraché, épaulé-jeté, total, squats et courbes. Estimation du prochain total (le coach valide).",
  },
  {
    title: "Compétitions, box et licences",
    description:
      "Engagements, résultats, cotisations, santé, test d'entrée box et import FFHM public.",
  },
] as const;

export const clubCopy = {
  eyebrow: "Le club",
  title: "Du CrossFit à la barre olympique",
  description:
    "AirTime Weightlifting est affilié FFHM et s'entraîne à AirTime Training. La plateforme sert le groupe haltéro, et les membres de la box qui veulent tester.",
  cta: { href: site.boxUrl, label: "Aller sur airtime-training.fr", external: true },
} as const;
