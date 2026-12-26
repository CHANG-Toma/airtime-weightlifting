import { createHmac, timingSafeEqual } from "node:crypto";

export function resolveSessionSecret(
  env: NodeJS.ProcessEnv = process.env,
): string | null {
  const secret = env.SESSION_SECRET?.trim();
  if (secret && secret.length >= 32) return secret;
  if (env.NODE_ENV === "production") return null;
  // Local-only fallback so `next dev` works without .env; never use in prod.
  return "dev-only-airtime-session-secret!!";
}

export function signSessionToken(userId: string, secret: string): string {
  const sig = createHmac("sha256", secret).update(userId).digest("base64url");
  return `${userId}.${sig}`;
}

export function verifySessionToken(
  token: string,
  secret: string,
): string | null {
  const sep = token.lastIndexOf(".");
  if (sep <= 0) return null;
  const userId = token.slice(0, sep);
  const sig = token.slice(sep + 1);
  if (!userId || !sig) return null;

  const expected = createHmac("sha256", secret)
    .update(userId)
    .digest("base64url");

  try {
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
    return userId;
  } catch {
    return null;
  }
}
