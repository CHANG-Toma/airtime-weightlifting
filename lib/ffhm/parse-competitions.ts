import { FFHM_HOME_LEAGUE, FFHM_SCORESHEET_ORIGIN } from "@/lib/ffhm/constants";
import { decodeHtml } from "@/lib/ffhm/html";

export type FfhmCompetition = {
  externalKey: string;
  name: string;
  date: string; // YYYY-MM-DD
  location: string;
  league: string;
  gender: string;
  kind: string;
  status: string;
  url: string;
  distanceKm: number | null;
};

const CITY_DISTANCE_KM: Record<string, number> = {
  "bois-d'arcy": 0,
  "bois d'arcy": 0,
  versailles: 12,
  chaville: 15,
  "rueil malmaison": 18,
  "rueil-malmaison": 18,
  nanterre: 22,
  "paris 13": 28,
  paris: 30,
  franconville: 35,
  "saint-denis": 35,
  "saint denis": 35,
  "le blanc-mesnil": 40,
  "le blanc mesnil": 40,
  chelles: 45,
  "île-de-france": 35,
  "ile-de-france": 35,
};

function normalizeCity(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function estimateDistanceKm(location: string): number | null {
  const key = normalizeCity(location);
  if (!key) return null;
  if (CITY_DISTANCE_KM[key] != null) return CITY_DISTANCE_KM[key];
  for (const [city, km] of Object.entries(CITY_DISTANCE_KM)) {
    if (key.includes(city) || city.includes(key)) return km;
  }
  return 40;
}

const LOCATION_NOISE =
  /^(hommes?|femmes?|féminines?|feminines?|mixte|n\s*2|nat\s*[12]|top\s*9)\s+/i;

/** Ville / club hôte depuis le libellé Scoresheet. */
export function locationFromName(name: string): string {
  const parts = name
    .split(" - ")
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length < 3) return "Île-de-France";

  let location = parts[2]!;
  location = location.replace(LOCATION_NOISE, "").trim();

  // "Cachan N2 Féminines BHC Rouen…" → Cachan
  const cut = location.search(
    /\s+(N2|NAT|TOP|REG|1E|1er|Plateau|Hommes|Femmes|Féminines)\b/i,
  );
  if (cut > 0) location = location.slice(0, cut).trim();

  if (!location || location.length > 42) return "Île-de-France";
  return location;
}

function isoFromOrder(order: string): string | null {
  if (!/^\d{8}$/.test(order)) return null;
  return `${order.slice(0, 4)}-${order.slice(4, 6)}-${order.slice(6, 8)}`;
}

/** Parse la liste publique Scoresheet, filtre ligue IDF. */
export function parseFfhmCompetitions(html: string): FfhmCompetition[] {
  const rows = [
    ...html.matchAll(/<tr>\s*<td class="text-nowrap">([\s\S]*?)<\/tr>/g),
  ];
  const meets: FfhmCompetition[] = [];

  for (const match of rows) {
    const row = match[0] ?? "";
    if (!row.includes(FFHM_HOME_LEAGUE)) continue;

    const link = row.match(
      /href="(\/scoresheet\/(?:team\/)?competition\/view\/(\d+))"\s*>\s*([^<]+)/,
    );
    const order = row.match(/data-order="(\d{8})"/);
    if (!link || !order) continue;

    const cells = [
      ...row.matchAll(
        /<td[^>]*class="[^"]*competition-datatable__col-(?:sm|md)"[^>]*>\s*([\s\S]*?)\s*<\/td>/g,
      ),
    ].map((cell) => decodeHtml(cell[1] ?? "").replace(/<[^>]+>/g, "").trim());

    const name = decodeHtml(link[3] ?? "");
    const date = isoFromOrder(order[1] ?? "");
    if (!name || !date) continue;

    const league = cells[0] || FFHM_HOME_LEAGUE;
    const gender = cells[1] || "";
    const kind = cells[2] || "";
    const status = cells[4] || cells[3] || "";
    const location = locationFromName(name);
    const path = link[1] ?? "";

    meets.push({
      externalKey: `ffhm-${link[2]}`,
      name,
      date,
      location,
      league,
      gender,
      kind,
      status,
      url: `${FFHM_SCORESHEET_ORIGIN}${path}`,
      distanceKm: estimateDistanceKm(location),
    });
  }

  return meets.sort((a, b) => a.date.localeCompare(b.date));
}

export function filterUpcomingCompetitions(
  meets: FfhmCompetition[],
  today = new Date(),
): FfhmCompetition[] {
  const start = new Date(today);
  start.setHours(0, 0, 0, 0);
  const iso = start.toISOString().slice(0, 10);
  return meets.filter((meet) => meet.date >= iso);
}

/** Compétitions IDF récentes (utile quand Scoresheet n'a rien à venir). */
export function filterRecentCompetitions(
  meets: FfhmCompetition[],
  daysBack = 45,
  today = new Date(),
): FfhmCompetition[] {
  const end = new Date(today);
  end.setHours(0, 0, 0, 0);
  const start = new Date(end);
  start.setDate(start.getDate() - daysBack);
  const startIso = start.toISOString().slice(0, 10);
  const endIso = end.toISOString().slice(0, 10);
  return meets
    .filter((meet) => meet.date >= startIso && meet.date < endIso)
    .sort((a, b) => b.date.localeCompare(a.date));
}
