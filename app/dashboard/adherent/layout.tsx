import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { AdherentShell } from "@/components/dashboard/AdherentShell";
import { dashboardPathForRole } from "@/lib/auth/password-login";
import { getSession } from "@/lib/auth/session";

export const instant = false;

export default async function AdherentLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await getSession();
  if (!session) redirect("/mon-espace");
  if (session.role !== Role.ADHERENT) {
    redirect(dashboardPathForRole(session.role));
  }

  return (
    <main className="flex min-h-dvh flex-1 flex-col">
      <AdherentShell userName={session.name}>{children}</AdherentShell>
    </main>
  );
}
