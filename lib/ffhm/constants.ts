export const FFHM_SCORESHEET_ORIGIN = "https://scoresheet.ffhaltero.fr";

export const FFHM_URLS = {
  competitions: `${FFHM_SCORESHEET_ORIGIN}/scoresheet/`,
  ageCategories: `${FFHM_SCORESHEET_ORIGIN}/scoresheet/agecategory/view/`,
  weightCategories: `${FFHM_SCORESHEET_ORIGIN}/scoresheet/weightcategory/view/`,
} as const;

/** Ligue locale AirTime (Bois-d'Arcy). */
export const FFHM_HOME_LEAGUE = "ILE-DE-FRANCE";

/** Cache fetch Next.js : 6 h. */
export const FFHM_REVALIDATE_SECONDS = 6 * 60 * 60;
