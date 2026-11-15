import { site } from "@/lib/site";

export const heroCopy = {
  brand: "AirTime",
  product: "Weightlifting",
  eyebrow: "Club affilié FFHM, Bois-d'Arcy",
  support:
    "Adhérents, séances, records et compétitions au même endroit. Pour les coachs et les haltérophiles de Bois-d'Arcy.",
  primaryCta: { href: "/#plateforme", label: "Voir la plateforme" },
  secondaryCta: { href: site.boxUrl, label: "Site de la box", external: true },
} as const;

export const platformCopy = {
  eyebrow: "La plateforme",
  title: "Le suivi du club, sans tableurs éparpillés.",
  intro:
    "Aujourd'hui les licences, les charges et les compétitions vivent dans des outils différents. Cet outil les regroupe pour AirTime Weightlifting.",
} as const;

export const platformPillars = [
  {
    title: "Séances",
    description:
      "Tu notes charges, séries et mouvements olympiques sur téléphone. L'historique reste dispo juste après.",
  },
  {
    title: "Records",
    description:
      "Arraché, épaulé-jeté, total, squats. L'athlète voit sa courbe, le coach voit le groupe.",
  },
  {
    title: "Compétitions et licences",
    description:
      "Engagements, catégories, cotisations et dates de validité santé au même endroit.",
  },
] as const;

export const clubCopy = {
  eyebrow: "Le club",
  title: "Du CrossFit à la barre olympique",
  description:
    "AirTime Weightlifting est affilié FFHM et s'entraîne à AirTime Training. La plateforme sert le groupe haltéro, et les membres de la box qui veulent tester.",
  cta: { href: site.boxUrl, label: "Aller sur airtime-training.fr", external: true },
} as const;
