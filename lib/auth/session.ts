import { cookies } from "next/headers";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/db";

export const DEMO_USER_COOKIE = "aw-demo-user-id";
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

export async function getSession(): Promise<SessionUser | null> {
  const jar = await cookies();
  const userId = jar.get(DEMO_USER_COOKIE)?.value;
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

export async function setDemoSession(userId: string, role: Role) {
  const jar = await cookies();
  jar.set(DEMO_USER_COOKIE, userId, cookieOptions);
  jar.set(DEMO_ROLE_COOKIE, role, cookieOptions);
}

export async function clearDemoSession() {
  const jar = await cookies();
  jar.delete(DEMO_USER_COOKIE);
  jar.delete(DEMO_ROLE_COOKIE);
}
