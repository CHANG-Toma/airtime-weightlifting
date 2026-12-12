import { cookies } from "next/headers";
import { Role } from "@prisma/client";
import {
  resolveSessionSecret,
  signSessionToken,
  verifySessionToken,
} from "@/lib/auth/session-token";
import { prisma } from "@/lib/db";

/** Signed session token cookie (userId.hmac). */
export const SESSION_COOKIE = "aw-session";

const LEGACY_USER_COOKIE = "aw-demo-user-id";
const LEGACY_ROLE_COOKIE = "aw-demo-role";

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

export async function getSession(): Promise<SessionUser | null> {
  const secret = resolveSessionSecret();
  if (!secret) return null;

  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const userId = verifySessionToken(token, secret);
  if (!userId) return null;

  return prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, name: true, role: true },
  });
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

export async function setDemoSession(userId: string) {
  const secret = resolveSessionSecret();
  if (!secret) {
    throw new Error("SESSION_SECRET manquant (min. 32 caractères).");
  }

  const jar = await cookies();
  jar.set(SESSION_COOKIE, signSessionToken(userId, secret), cookieOptions);
  jar.delete(LEGACY_USER_COOKIE);
  jar.delete(LEGACY_ROLE_COOKIE);
}

export async function clearDemoSession() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
  jar.delete(LEGACY_USER_COOKIE);
  jar.delete(LEGACY_ROLE_COOKIE);
}
