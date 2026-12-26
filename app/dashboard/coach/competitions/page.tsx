import { CoachCompetitions } from "@/components/dashboard/CoachCompetitions";
import { dashboardCopy } from "@/components/dashboard/copy";
import { requireCoachSession } from "@/lib/auth/coach";
import { getCoachCompetitions } from "@/lib/data/dashboard";

export const instant = false;

export const metadata = {
  title: dashboardCopy.competitionsPage.title,
  robots: { index: false, follow: false },
};

export default async function CoachCompetitionsPage() {
  await requireCoachSession();
  const data = await getCoachCompetitions();

  return <CoachCompetitions data={data} />;
}                                                                                                                                                                     
