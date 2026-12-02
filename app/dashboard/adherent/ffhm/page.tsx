import { AdherentFfhm } from "@/components/dashboard/AdherentFfhm";
import { dashboardCopy } from "@/components/dashboard/copy";
import { getSession } from "@/lib/auth/session";
import { getAdherentDashboard } from "@/lib/data/dashboard";

export const instant = false;

export const metadata = {
  title: dashboardCopy.adherent.ffhmPageTitle,
  robots: { index: false, follow: false },
};

export default async function AdherentFfhmPage() {
  const session = await getSession();
  if (!session) return null;

  const data = await getAdherentDashboard(session.id);

  return <AdherentFfhm data={data} />;
}
