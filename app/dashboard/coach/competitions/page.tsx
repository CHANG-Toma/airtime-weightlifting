import { CoachCompetitions } from "@/components/dashboard/CoachCompetitions";
import { CoachShell } from "@/components/dashboard/CoachShell";
import { dashboardCopy } from "@/components/dashboard/copy";
import { requireCoachSession, roleLabel } from "@/lib/auth/coach";
import { getCoachCompetitions } from "@/lib/data/dashboard";

export const instant = false;

export const metadata = {
  title: dashboardCopy.competitionsPage.title,
  robots: { index: false, follow: false },
};

export default async function CoachCompetitionsPage() {
  const session = await requireCoachSession();
  const competitions = await getCoachCompetitions();

  return (
    <CoachShell
      title={dashboardCopy.competitionsPage.title}
      support={dashboardCopy.competitionsPage.support}
      userName={session.name}
      roleLabel={roleLabel(session.role)}
    >
      <CoachCompetitions competitions={competitions} />
    </CoachShell>
  );
}
