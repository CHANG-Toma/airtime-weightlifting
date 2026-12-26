export function formatDate(value: Date) {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(value);
}

export function formatKg(value: number | null | undefined) {
  if (value == null) return "-";
  return `${value} kg`;
}

export function formatPct(part: number, total: number) {
  if (total === 0) return "0 %";
  return `${Math.round((part / total) * 100)} %`;
}
