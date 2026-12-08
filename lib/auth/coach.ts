import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { getSession, type SessionUser } from "@/lib/auth/session";

export async function requireCoachSession(): Promise<SessionUser> {
  const session = await getSession();
  if (!session) redirect("/mon-espace");
  if (session.role === Role.ADHERENT || session.role === Role.BOX) {
    redirect("/dashboard/adherent");
  }
  return session;
}

export function roleLabel(role: Role) {
  if (role === Role.PRESIDENT) return "Président";
  if (role === Role.COACH) return "Coach";
  if (role === Role.BOX) return "Box";
  return "Adhérent";
}
