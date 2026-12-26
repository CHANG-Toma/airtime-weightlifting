import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { dashboardPathForRole } from "@/lib/auth/password-login";
import { getSession, type SessionUser } from "@/lib/auth/session";

export async function requireAdminSession(): Promise<SessionUser> {
  const session = await getSession();
  if (!session) redirect("/mon-espace");
  if (session.role === Role.ADMIN) return session;
  redirect(dashboardPathForRole(session.role));
}