import { notFound } from "next/navigation";
import { CoachAthleteStats } from "@/components/dashboard/CoachAthleteStats";
import { CoachShell } from "@/components/dashboard/CoachShell";
import { dashboardCopy } from "@/components/dashboard/copy";
import { requireCoachSession, roleLabel } from "@/lib/auth/coach";
import { getAthleteStats } from "@/lib/data/athlete-stats";

export const instant = false;

export const metadata = {
  title: dashboardCopy.athleteStats.title,
  robots: { index: false, follow: false },
};

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function CoachAthleteStatsPage({ params }: PageProps) {
  const session = await requireCoachSession();
  const { id } = await params;
  const data = await getAthleteStats(id);
  if (!data) notFound();

  return (
    <CoachShell
      title={data.athlete.name}
      support={dashboardCopy.athleteStats.support}
      userName={session.name}
      roleLabel={roleLabel(session.role)}
    >
      <CoachAthleteStats data={data} />
    </CoachShell>
  );
}
