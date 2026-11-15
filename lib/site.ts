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
  { href: site.boxUrl, label: "AirTime Training", external: true },
] as const;

export const espaceNav = {
  href: "/mon-espace",
  label: "Mon espace",
  shortLabel: "Espace",
} as const;
