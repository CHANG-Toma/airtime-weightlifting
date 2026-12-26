/** Décodage HTML minimal pour les pages Scoresheet FFHM (sans dépendance). */

const NAMED: Record<string, string> = {
  nbsp: " ",
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  eacute: "é",
  Eacute: "É",
  egrave: "è",
  Egrave: "È",
  agrave: "à",
  Agrave: "À",
  acirc: "â",
  ecirc: "ê",
  icirc: "î",
  ocirc: "ô",
  ucirc: "û",
  uuml: "ü",
  ccedil: "ç",
  deg: "°",
};

export function decodeHtml(input: string): string {
  return input
    .replace(/&([a-zA-Z]+);/g, (match, name: string) => NAMED[name] ?? match)
    .replace(/&#(\d+);/g, (_, code: string) =>
      String.fromCharCode(Number(code)),
    )
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex: string) =>
      String.fromCharCode(Number.parseInt(hex, 16)),
    )
    .replace(/\s+/g, " ")
    .trim();
}

export function stripTags(input: string): string {
  return decodeHtml(input.replace(/<[^>]+>/g, " "));
}
