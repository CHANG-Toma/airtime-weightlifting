import { notFound } from "next/navigation";
import { CoachAthleteProfile } from "@/components/dashboard/CoachAthleteProfile";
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

export default async function CoachAthletePage({ params }: PageProps) {
  const session = await requireCoachSession();
  const { id } = await params;
  const data = await getAthleteStats(id);
  if (!data) notFound();

  return (
    <CoachShell
      title={data.athlete.name}
      userName={session.name}
      roleLabel={roleLabel(session.role)}
    >
      <CoachAthleteProfile data={data} />
    </CoachShell>
  );
}
