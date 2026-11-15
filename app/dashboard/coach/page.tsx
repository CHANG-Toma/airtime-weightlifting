import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { CoachDashboard } from "@/components/dashboard/CoachDashboard";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { dashboardCopy } from "@/components/dashboard/copy";
import { getSession } from "@/lib/auth/session";
import { getCoachDashboard } from "@/lib/data/dashboard";

export const instant = false;

export const metadata = {
  title: dashboardCopy.coachTitle,
  robots: { index: false, follow: false },
};

export default async function CoachDashboardPage() {
  const session = await getSession();
  if (!session) redirect("/mon-espace");
  if (session.role === Role.ADHERENT) redirect("/dashboard/adherent");

  const data = await getCoachDashboard();

  return (
    <main className="flex flex-1 flex-col">
      <DashboardShell
        title={dashboardCopy.coachTitle}
        userName={session.name}
        roleLabel={session.role === Role.PRESIDENT ? "Président" : "Coach"}
      >
        <CoachDashboard data={data} />
      </DashboardShell>
    </main>
  );
}
