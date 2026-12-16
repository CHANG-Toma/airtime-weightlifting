/** Disques compétition (couleurs IWF / FFHM). */
export const COMPETITION_PLATES = [
  { kg: 25, key: "red", color: "#e11d48", text: "#fff" },
  { kg: 20, key: "blue", color: "#2563eb", text: "#fff" },
  { kg: 15, key: "yellow", color: "#eab308", text: "#111" },
  { kg: 10, key: "green", color: "#16a34a", text: "#fff" },
  { kg: 5, key: "white", color: "#f8fafc", text: "#111" },
  { kg: 2.5, key: "black", color: "#171717", text: "#fff" },
  /** Change plate (souvent nécessaire pour les totaux impairs). */
  { kg: 1.25, key: "silver", color: "#94a3b8", text: "#111" },
] as const;

export type PlateKey = (typeof COMPETITION_PLATES)[number]["key"];

export type LoadedPlate = {
  kg: number;
  key: PlateKey;
  color: string;
  text: string;
};

export type BarbellLoadPlan = {
  totalKg: number;
  barKg: 15 | 20;
  collarKg: number;
  /** Disques d’un côté, du plus gros (près de la barre) au plus petit. */
  platesPerSide: LoadedPlate[];
  exact: boolean;
};

const COLLAR_KG = 2.5;

function greedyPlates(sideKg: number): { plates: LoadedPlate[]; left: number } {
  let remaining = Math.round(sideKg * 100) / 100;
  const plates: LoadedPlate[] = [];
  for (const plate of COMPETITION_PLATES) {
    while (remaining + 1e-9 >= plate.kg) {
      plates.push({
        kg: plate.kg,
        key: plate.key,
        color: plate.color,
        text: plate.text,
      });
      remaining = Math.round((remaining - plate.kg) * 100) / 100;
    }
  }
  return { plates, left: remaining };
}

function planForBar(totalKg: number, barKg: 15 | 20): BarbellLoadPlan | null {
  const collars = COLLAR_KG * 2;
  const platesTotal = totalKg - barKg - collars;
  if (platesTotal < -1e-9) return null;
  if (Math.abs(platesTotal) < 1e-9) {
    return {
      totalKg,
      barKg,
      collarKg: COLLAR_KG,
      platesPerSide: [],
      exact: true,
    };
  }
  // Chaque côté doit être égal.
  const side = platesTotal / 2;
  if (Math.abs(side * 2 - platesTotal) > 1e-6) return null;

  const { plates, left } = greedyPlates(side);
  return {
    totalKg,
    barKg,
    collarKg: COLLAR_KG,
    platesPerSide: plates,
    exact: left < 1e-6,
  };
}

/**
 * Calcule le chargement. Préfère barre 20 kg, sinon 15 kg (féminine)
 * si ça tombe juste.
 */
export function computeBarbellLoad(totalKg: number): BarbellLoadPlan | null {
  if (!Number.isFinite(totalKg) || totalKg <= 0) return null;

  const mens = planForBar(totalKg, 20);
  if (mens?.exact) return mens;

  const womens = planForBar(totalKg, 15);
  if (womens?.exact) return womens;

  // Fallback : meilleure approximation (reste le plus petit).
  const candidates = [mens, womens].filter(Boolean) as BarbellLoadPlan[];
  if (candidates.length === 0) return null;
  return candidates.sort((a, b) => {
    const leftA = a.exact ? 0 : 1;
    const leftB = b.exact ? 0 : 1;
    return leftA - leftB;
  })[0];
}

/** Compte les disques par type (pour légende). */
export function countPlates(plates: LoadedPlate[]): Array<{
  kg: number;
  key: PlateKey;
  color: string;
  count: number;
}> {
  const map = new Map<string, { kg: number; key: PlateKey; color: string; count: number }>();
  for (const plate of plates) {
    const current = map.get(plate.key);
    if (current) current.count += 1;
    else {
      map.set(plate.key, {
        kg: plate.kg,
        key: plate.key,
        color: plate.color,
        count: 1,
      });
    }
  }
  return [...map.values()];
}
