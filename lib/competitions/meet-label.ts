/** Découpe un libellé Scoresheet : "IDF - Challenge - Ville - plateau…". */
export function parseMeetLabel(name: string) {
  const parts = name
    .split(" - ")
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length >= 4) {
    return {
      event: parts[1] ?? name,
      host: parts[2] ?? null,
      plateau: parts.slice(3).join(" / "),
      listLabel: `${parts[2]} / ${parts.slice(3).join(" / ")}`,
    };
  }

  if (parts.length === 3) {
    return {
      event: parts[1] ?? name,
      host: parts[2] ?? null,
      plateau: null as string | null,
      listLabel: parts[2] ?? name,
    };
  }

  if (parts.length === 2) {
    return {
      event: parts[0] ?? name,
      host: parts[1] ?? null,
      plateau: null as string | null,
      listLabel: parts[1] ?? name,
    };
  }

  return {
    event: name,
    host: null as string | null,
    plateau: null as string | null,
    listLabel: name,
  };
}

export function groupMeetsByDate<T extends { date: string }>(meets: T[]) {
  const groups = new Map<string, T[]>();
  for (const meet of meets) {
    const list = groups.get(meet.date) ?? [];
    list.push(meet);
    groups.set(meet.date, list);
  }
  return [...groups.entries()].map(([date, items]) => ({ date, items }));
}
