import { AdherentPalmares } from "@/components/dashboard/AdherentPalmares";
import { dashboardCopy } from "@/components/dashboard/copy";
import { getSession } from "@/lib/auth/session";
import { getAdherentPalmares } from "@/lib/data/adherent-palmares";

export const instant = false;

export const metadata = {
  title: dashboardCopy.adherent.palmaresPageTitle,
  robots: { index: false, follow: false },
};

export default async function AdherentPalmaresPage() {
  const session = await getSession();
  if (!session) return null;

  const data = await getAdherentPalmares(session.id);

  return <AdherentPalmares data={data} />;
}
