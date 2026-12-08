import type { ReactNode } from "react";
import { CoachShell } from "@/components/dashboard/CoachShell";
import { requireCoachSession, roleLabel } from "@/lib/auth/coach";

export const instant = false;

export default async function CoachLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await requireCoachSession();

  return (
    <main className="flex min-h-dvh flex-1 flex-col">
      <CoachShell userName={session.name} roleLabel={roleLabel(session.role)}>
        {children}
      </CoachShell>
    </main>
  );
}
