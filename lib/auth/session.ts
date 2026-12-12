import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/db";

/** Signed session token (userId.hmac). Legacy unsigned cookies are ignored. */
export const SESSION_COOKIE = "aw-session";
/** @deprecated Cleared on logout; never trusted for auth. */
export const DEMO_USER_COOKIE = "aw-demo-user-id";
/** @deprecated Cleared on logout; never trusted for auth. */
export const DEMO_ROLE_COOKIE = "aw-demo-role";

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: Role;
};

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  secure: process.env.NODE_ENV === "production",
  maxAge: 60 * 60 * 24 * 14,
};

function getSessionSecret(): string | null {
  const secret = process.env.SESSION_SECRET?.trim();
  if (secret && secret.length >= 32) return secret;
  if (process.env.NODE_ENV === "production") return null;
  // Local-only fallback so `next dev` works without .env; never use in prod.
  return "dev-only-airtime-session-secret!!";
}

function signUserId(userId: string, secret: string): string {
  const sig = createHmac("sha256", secret).update(userId).digest("base64url");
  return `${userId}.${sig}`;
}

function verifySignedUserId(token: string, secret: string): string | null {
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

export async function getSession(): Promise<SessionUser | null> {
  const secret = getSessionSecret();
  if (!secret) return null;

  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const userId = verifySignedUserId(token, secret);
  if (!userId) return null;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, name: true, role: true },
  });

  return user;
}

export async function requireSession(allowed?: Role[]): Promise<SessionUser> {
  const session = await getSession();
  if (!session) {
    throw new Error("UNAUTHORIZED");
  }
  if (allowed && !allowed.includes(session.role)) {
    throw new Error("FORBIDDEN");
  }
  return session;
}

export async function setDemoSession(userId: string, _role: Role) {
  const secret = getSessionSecret();
  if (!secret) {
    throw new Error("SESSION_SECRET manquant (min. 32 caractères).");
  }

  const jar = await cookies();
  jar.set(SESSION_COOKIE, signUserId(userId, secret), cookieOptions);
  // Drop legacy forgeable cookies if still present.
  jar.delete(DEMO_USER_COOKIE);
  jar.delete(DEMO_ROLE_COOKIE);
}

export async function clearDemoSession() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
  jar.delete(DEMO_USER_COOKIE);
  jar.delete(DEMO_ROLE_COOKIE);
}
