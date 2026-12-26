import { redirect } from "next/navigation";
import { dashboardPathForRole } from "@/lib/auth/password-login";
import { hasCoachStaffAccess } from "@/lib/auth/roles";
import { getSession, type SessionUser } from "@/lib/auth/session";

export async function requireCoachSession(): Promise<SessionUser> {
  const session = await getSession();
  if (!session) redirect("/mon-espace");
  if (hasCoachStaffAccess(session.role)) return session;
  redirect(dashboardPathForRole(session.role));
}
