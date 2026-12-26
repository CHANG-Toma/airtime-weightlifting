export function appBaseUrl() {
  const explicit = process.env.APP_URL?.trim();
  if (explicit) return explicit.replace(/\/$/, "");
  if (process.env.NODE_ENV === "production") {
    throw new Error("APP_URL manquant.");
  }
  return "http://localhost:3000";
}

export function buildActivationUrl(rawToken: string) {
  return `${appBaseUrl()}/activer/${rawToken}`;
}