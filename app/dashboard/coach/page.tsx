import { CoachOverview } from "@/components/dashboard/CoachOverview";
import { dashboardCopy } from "@/components/dashboard/copy";
import { requireCoachSession } from "@/lib/auth/coach";
import { getCoachOverview } from "@/lib/data/dashboard";

export const instant = false;

export const metadata = {
  title: dashboardCopy.overview.title,
  robots: { index: false, follow: false },
};

export default async function CoachDashboardPage() {
  const session = await requireCoachSession();
  const data = await getCoachOverview();

  return <CoachOverview data={data} userName={session.name} />;
}
