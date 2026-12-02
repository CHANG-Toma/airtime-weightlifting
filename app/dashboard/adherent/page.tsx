import { AdherentDashboard } from "@/components/dashboard/AdherentDashboard";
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
  if (!session) return null;

  const data = await getAdherentDashboard(session.id);

  return <AdherentDashboard data={data} />;
}
