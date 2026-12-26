import type { ReactNode } from "react";
import { Role } from "@prisma/client";
import { CoachShell } from "@/components/dashboard/CoachShell";
import { dashboardCopy } from "@/components/dashboard/copy";
import { requireCoachSession } from "@/lib/auth/coach";

export const instant = false;

export default async function CoachLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await requireCoachSession();
  const roleLabel =
    session.role === Role.ADMIN
      ? dashboardCopy.adminRole
      : dashboardCopy.coachRole;

  return (
    <main className="flex min-h-dvh flex-1 flex-col">
      <CoachShell
        userName={session.name}
        roleLabel={roleLabel}
        showAccountsNav={session.role === Role.ADMIN}
      >
        {children}
      </CoachShell>
    </main>
  );
}
