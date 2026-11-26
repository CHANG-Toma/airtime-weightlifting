/**
 * Catalogue local des compétitions autour de Bois-d'Arcy (Yvelines / IDF).
 * Remplace un scrape FFHM pour le MVP : sources stables, sans HTML fragile.
 * Plus tard : brancher l'import calendrier FFHM officiel.
 */

export type NearbyCompetition = {
  externalKey: string;
  name: string;
  date: string; // YYYY-MM-DD
  location: string;
  distanceKm: number;
  source: "FFHM-catalogue";
};

function isoDaysFromNow(days: number) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

/** Généré relatif à "aujourd'hui" pour que la démo reste utile. */
export function getNearbyCompetitionsCatalog(): NearbyCompetition[] {
  const catalog: NearbyCompetition[] = [
    {
      externalKey: "nearby-yvelines-open",
      name: "Open Yvelines",
      date: isoDaysFromNow(21),
      location: "Versailles (78)",
      distanceKm: 12,
      source: "FFHM-catalogue",
    },
    {
      externalKey: "nearby-bois-darcy-club",
      name: "Challenge AirTime",
      date: isoDaysFromNow(35),
      location: "Bois-d'Arcy (78)",
      distanceKm: 0,
      source: "FFHM-catalogue",
    },
    {
      externalKey: "nearby-idf-criterium",
      name: "Critérium Île-de-France",
      date: isoDaysFromNow(48),
      location: "Saint-Denis (93)",
      distanceKm: 35,
      source: "FFHM-catalogue",
    },
    {
      externalKey: "nearby-hauts-seine",
      name: "Championnat des Hauts-de-Seine",
      date: isoDaysFromNow(60),
      location: "Nanterre (92)",
      distanceKm: 22,
      source: "FFHM-catalogue",
    },
    {
      externalKey: "nearby-essonne",
      name: "Open Essonne",
      date: isoDaysFromNow(75),
      location: "Évry (91)",
      distanceKm: 40,
      source: "FFHM-catalogue",
    },
  ];
  return catalog.sort((a, b) => a.date.localeCompare(b.date));
}
