import { fetchFfhmCategories, fetchFfhmMinima } from "@/lib/ffhm/client";
import { FFHM_URLS } from "@/lib/ffhm/constants";

/** Référentiel catégories FFHM (âge + poids). */
export async function getFfhmCategoriesReference() {
  const { categories, meta } = await fetchFfhmCategories();
  return {
    ...categories,
    meta,
    links: {
      age: FFHM_URLS.ageCategories,
      weight: FFHM_URLS.weightCategories,
      competitions: FFHM_URLS.competitions,
    },
  };
}

/** Minima qualificatifs FFHM (Scoresheet). */
export async function getFfhmMinimaReference() {
  const { minima, meta } = await fetchFfhmMinima();
  return {
    ...minima,
    meta,
    links: {
      masculin: FFHM_URLS.minimaMasculin,
      feminin: FFHM_URLS.minimaFeminin,
    },
  };
}
