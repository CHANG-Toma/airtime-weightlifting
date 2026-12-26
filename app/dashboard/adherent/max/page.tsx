import { AdherentMax } from "@/components/dashboard/AdherentMax";
import { dashboardCopy } from "@/components/dashboard/copy";
import { getSession } from "@/lib/auth/session";
import { getAdherentDashboard } from "@/lib/data/dashboard";

export const instant = false;

export const metadata = {
  title: dashboardCopy.adherent.maxPageTitle,
  robots: { index: false, follow: false },
};

export default async function AdherentMaxPage() {
  const session = await getSession();
  if (!session) return null;

  const data = await getAdherentDashboard(session.id);

  return <AdherentMax data={data} />;
}
