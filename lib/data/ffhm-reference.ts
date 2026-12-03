import { fetchFfhmCategories } from "@/lib/ffhm/client";
import { FFHM_URLS } from "@/lib/ffhm/constants";

/** Référentiel catégories FFHM (âge + poids) pour le coach. */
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
