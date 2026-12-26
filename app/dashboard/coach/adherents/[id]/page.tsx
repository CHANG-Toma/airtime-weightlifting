import { notFound } from "next/navigation";
import { CoachAthleteProfile } from "@/components/dashboard/CoachAthleteProfile";
import { dashboardCopy } from "@/components/dashboard/copy";
import { requireCoachSession } from "@/lib/auth/coach";
import { getAthleteStats } from "@/lib/data/athlete-stats";

export const instant = false;

export const metadata = {
  title: dashboardCopy.athleteStats.title,
  robots: { index: false, follow: false },
};

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function CoachAthletePage({ params }: PageProps) {
  await requireCoachSession();
  const { id } = await params;
  const data = await getAthleteStats(id);
  if (!data) notFound();

  return <CoachAthleteProfile data={data} />;
}
