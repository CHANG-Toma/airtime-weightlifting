export const site = {
  name: "AirTime Weightlifting",
  shortName: "AirTime",
  tagline: "Haltérophilie, Bois-d'Arcy",
  description:
    "Outil de suivi pour le club AirTime Weightlifting (FFHM) : adhérents, séances, records et compétitions.",
  boxUrl: "https://www.airtime-training.fr/",
  contactEmail: "contact@airtime-training.fr",
  phone: "06 18 74 15 88",
  address: "2 Rue Charlie Chaplin, 78390 Bois-d'Arcy, France",
  instagram: "https://www.instagram.com/airtime_training/",
} as const;

/** Anchors via `/#…` so they work from any page, not only `/`. */
export const navLinks = [
  { href: "/#plateforme", label: "La plateforme" },
  { href: "/#club", label: "Le club" },
  { href: site.boxUrl, label: "Box AirTime", external: true },
] as const;

export const espaceNav = {
  href: "/mon-espace",
  label: "Mon espace",
  shortLabel: "Espace",
} as const;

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
    "AirTime Weightlifting est affilié FFHM et s'entraîne dans la box AirTime Training. La plateforme sert le groupe haltéro, et les membres de la box qui veulent tester.",
  cta: { href: site.boxUrl, label: "Aller sur airtime-training.fr", external: true },
} as const;

export const espaceCopy = {
  title: "Mon espace",
  support: "Connexion adhérent pour suivre séances, records et compétitions.",
  emailLabel: "Email",
  emailPlaceholder: "prenom@email.fr",
  passwordLabel: "Mot de passe",
  passwordPlaceholder: "Ton mot de passe",
  submitLabel: "Se connecter",
  forgotLabel: "Mot de passe oublié ?",
  peppyNote: "Connexion avec le compte adhérent Peppy.",
  backHomeLabel: "Retour à l'accueil",
} as const;
