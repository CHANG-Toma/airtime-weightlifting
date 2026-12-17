/** Format licence FFHM accepté côté club (anti-saisie fantaisie). */
const LICENCE_RE = /^[A-Za-z0-9][A-Za-z0-9-]{4,38}$/;

export function isValidFfhmLicence(
  value: string | null | undefined,
): boolean {
  if (value == null) return false;
  const trimmed = value.trim();
  if (trimmed.length < 6 || trimmed.length > 40) return false;
  if (!LICENCE_RE.test(trimmed)) return false;
  return /\d/.test(trimmed);
}

export function normalizeFfhmLicence(
  value: string | null | undefined,
): string | null {
  if (value == null) return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}
