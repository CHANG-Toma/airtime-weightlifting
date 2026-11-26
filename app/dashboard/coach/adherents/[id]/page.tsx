import { notFound } from "next/navigation";
import {
  CoachAthleteProfile,
  type AthleteTab,
} from "@/components/dashboard/CoachAthleteProfile";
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
  searchParams: Promise<{ tab?: string }>;
};

function parseTab(value: string | undefined): AthleteTab {
  if (value === "training" || value === "stats" || value === "competition") {
    return value;
  }
  return "competition";
}

export default async function CoachAthletePage({
  params,
  searchParams,
}: PageProps) {
  const session = await requireCoachSession();
  const { id } = await params;
  const query = await searchParams;
  const data = await getAthleteStats(id);
  if (!data) notFound();

  return (
    <CoachShell
      title={data.athlete.name}
      support={dashboardCopy.athleteStats.support}
      userName={session.name}
      roleLabel={roleLabel(session.role)}
    >
      <CoachAthleteProfile data={data} tab={parseTab(query.tab)} />
    </CoachShell>
  );
}
