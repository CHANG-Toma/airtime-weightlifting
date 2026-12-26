import { CoachTraining } from "@/components/dashboard/CoachTraining";
import { dashboardCopy } from "@/components/dashboard/copy";
import { requireCoachSession } from "@/lib/auth/coach";
import { getCoachTrainingBoard } from "@/lib/data/dashboard";

export const instant = false;

export const metadata = {
  title: dashboardCopy.trainingPage.title,
  robots: { index: false, follow: false },
};

export default async function TrainingPage() {
  const session = await requireCoachSession();
  const data = await getCoachTrainingBoard();

  return <CoachTraining data={data} coachName={session.name} />;
}
