import { AdherentCompetitions } from "@/components/dashboard/AdherentCompetitions";
import { dashboardCopy } from "@/components/dashboard/copy";
import { getSession } from "@/lib/auth/session";
import { getAdherentCompetitions } from "@/lib/data/adherent-competitions";

export const instant = false;

export const metadata = {
  title: dashboardCopy.adherent.competitionsPageTitle,
  robots: { index: false, follow: false },
};

export default async function AdherentCompetitionsPage() {
  const session = await getSession();
  if (!session) return null;

  const data = await getAdherentCompetitions(session.id);

  return <AdherentCompetitions data={data} />;
}
