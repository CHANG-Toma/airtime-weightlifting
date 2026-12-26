import { CoachAthletes } from "@/components/dashboard/CoachAthletes";
import { dashboardCopy } from "@/components/dashboard/copy";
import { requireCoachSession } from "@/lib/auth/coach";
import { getCoachAthletes } from "@/lib/data/dashboard";

export const instant = false;

export const metadata = {
  title: dashboardCopy.athletes.title,
  robots: { index: false, follow: false },
};

export default async function CoachAthletesPage() {
  await requireCoachSession();
  const athletes = await getCoachAthletes();

  return <CoachAthletes athletes={athletes} />;
}
