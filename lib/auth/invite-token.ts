import { createHash, randomBytes } from "node:crypto";

const INVITE_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 jours

export function createInviteToken() {
  const raw = randomBytes(32).toString("base64url");
  return {
    raw,
    hash: hashInviteToken(raw),
    expiresAt: new Date(Date.now() + INVITE_TTL_MS),
  };
}

export function hashInviteToken(raw: string) {
  return createHash("sha256").update(raw).digest("base64url");
}
