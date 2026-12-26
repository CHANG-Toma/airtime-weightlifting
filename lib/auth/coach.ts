import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { dashboardPathForRole } from "@/lib/auth/password-login";
import { getSession, type SessionUser } from "@/lib/auth/session";

export async function requireCoachSession(): Promise<SessionUser> {
  const session = await getSession();
  if (!session) redirect("/mon-espace");
  if (session.role === Role.COACH) return session;
  redirect(dashboardPathForRole(session.role));
}
