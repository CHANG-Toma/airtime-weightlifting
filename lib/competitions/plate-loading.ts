/** Disques compétition (couleurs IWF / FFHM) + change plates. */
export const COMPETITION_PLATES = [
  { kg: 25, key: "red", color: "#e11d48", text: "#fff" },
  { kg: 20, key: "blue", color: "#2563eb", text: "#fff" },
  { kg: 15, key: "yellow", color: "#eab308", text: "#111" },
  { kg: 10, key: "green", color: "#16a34a", text: "#fff" },
  { kg: 5, key: "white", color: "#f8fafc", text: "#111" },
  { kg: 2.5, key: "black", color: "#171717", text: "#fff" },
  { kg: 1.25, key: "silver", color: "#94a3b8", text: "#111" },
  { kg: 0.5, key: "greenLite", color: "#86efac", text: "#111" },
  { kg: 0.25, key: "whiteLite", color: "#e2e8f0", text: "#111" },
] as const;

export type PlateKey = (typeof COMPETITION_PLATES)[number]["key"];

export type BarPlatform = "men" | "women";

export type LoadedPlate = {
  kg: number;
  key: PlateKey;
  color: string;
  text: string;
};

export type BarbellLoadPlan = {
  totalKg: number;
  platform: BarPlatform;
  barKg: 15 | 20;
  /** Disques d’un côté, du plus gros (près de la barre) au plus petit. */
  platesPerSide: LoadedPlate[];
  exact: boolean;
};

export function barKgForPlatform(platform: BarPlatform): 15 | 20 {
  return platform === "women" ? 15 : 20;
}

/**
 * Plateau femme / homme depuis la catégorie d’inscription.
 * Grilles FFHM féminines typiques (≤ 76, + 61/64/71 seed club).
 */
export function inferBarPlatform(
  category: string | null | undefined,
): BarPlatform {
  const raw = String(category ?? "").trim().toLowerCase();
  if (/f[eé]m|woman|women|fille/.test(raw)) return "women";
  if (/masc|homme|men|garçon|garcon/.test(raw)) return "men";

  const n = Number(raw.replace(/[^\d.]/g, ""));
  if (!Number.isFinite(n) || n <= 0) return "men";

  // Catégories poids féminines courantes (FFHM / IWF récentes).
  const womenClasses = new Set([
    45, 48, 49, 53, 55, 57, 58, 59, 61, 63, 64, 69, 71, 75, 76,
  ]);
  if (womenClasses.has(n)) return "women";
  return "men";
}

function roundKg(value: number): number {
  return Math.round(value * 100) / 100;
}

function greedyPlates(sideKg: number): { plates: LoadedPlate[]; left: number } {
  let remaining = roundKg(sideKg);
  const plates: LoadedPlate[] = [];
  for (const plate of COMPETITION_PLATES) {
    while (remaining + 1e-9 >= plate.kg) {
      plates.push({
        kg: plate.kg,
        key: plate.key,
        color: plate.color,
        text: plate.text,
      });
      remaining = roundKg(remaining - plate.kg);
    }
  }
  return { plates, left: remaining };
}

/**
 * Chargement sans colliers dans le total.
 * total = barre (15 ou 20) + 2 × disques d’un côté.
 */
export function computeBarbellLoad(
  totalKg: number,
  platform: BarPlatform,
): BarbellLoadPlan | null {
  if (!Number.isFinite(totalKg) || totalKg <= 0) return null;

  const barKg = barKgForPlatform(platform);
  const platesTotal = roundKg(totalKg - barKg);
  if (platesTotal < -1e-9) return null;

  if (Math.abs(platesTotal) < 1e-9) {
    return {
      totalKg,
      platform,
      barKg,
      platesPerSide: [],
      exact: true,
    };
  }

  // Totaux non pairables à 0,25 kg près → approximation.
  const side = roundKg(platesTotal / 2);
  if (Math.abs(roundKg(side * 2) - platesTotal) > 1e-6) {
    const { plates } = greedyPlates(side);
    return {
      totalKg,
      platform,
      barKg,
      platesPerSide: plates,
      exact: false,
    };
  }

  const { plates, left } = greedyPlates(side);
  return {
    totalKg,
    platform,
    barKg,
    platesPerSide: plates,
    exact: left < 1e-6,
  };
}

/** Compte les disques par type (pour légende, un côté). */
export function countPlates(plates: LoadedPlate[]): Array<{
  kg: number;
  key: PlateKey;
  color: string;
  count: number;
}> {
  const map = new Map<
    string,
    { kg: number; key: PlateKey; color: string; count: number }
  >();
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
