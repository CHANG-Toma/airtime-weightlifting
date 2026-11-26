import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { AdherentDashboard } from "@/components/dashboard/AdherentDashboard";
import { AdherentShell } from "@/components/dashboard/AdherentShell";
import { dashboardCopy } from "@/components/dashboard/copy";
import { getSession } from "@/lib/auth/session";
import { getAdherentDashboard } from "@/lib/data/dashboard";

export const instant = false;

export const metadata = {
  title: dashboardCopy.adherentTitle,
  robots: { index: false, follow: false },
};

export default async function AdherentDashboardPage() {
  const session = await getSession();
  if (!session) redirect("/mon-espace");
  if (session.role !== Role.ADHERENT && session.role !== Role.BOX) {
    redirect("/dashboard/coach");
  }

  const data = await getAdherentDashboard(session.id);

  return (
    <main className="flex flex-1 flex-col">
      <AdherentShell userName={session.name}>
        <AdherentDashboard data={data} />
      </AdherentShell>
    </main>
  );
}
