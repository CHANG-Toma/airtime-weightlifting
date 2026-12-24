import { createHash, randomBytes } from "node:crypto";

const ACTIVATION_TTL_MS = 1000 * 60 * 60 * 48;

export function createActivationToken() {
  const raw = randomBytes(32).toString("base64url");
  return {
    raw,
    hash: hashActivationToken(raw),
    expiresAt: new Date(Date.now() + ACTIVATION_TTL_MS),
  };
}

export function hashActivationToken(raw: string) {
  return createHash("sha256").update(raw).digest("base64url");
}