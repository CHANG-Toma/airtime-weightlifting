import { CoachAthletes } from "@/components/dashboard/CoachAthletes";
import { CoachShell } from "@/components/dashboard/CoachShell";
import { dashboardCopy } from "@/components/dashboard/copy";
import { requireCoachSession, roleLabel } from "@/lib/auth/coach";
import { getCoachAthletes } from "@/lib/data/dashboard";

export const instant = false;

export const metadata = {
  title: dashboardCopy.athletes.title,
  robots: { index: false, follow: false },
};

export default async function CoachAthletesPage() {
  const session = await requireCoachSession();
  const athletes = await getCoachAthletes();

  return (
    <CoachShell
      title={dashboardCopy.athletes.title}
      support={dashboardCopy.athletes.support}
      userName={session.name}
      roleLabel={roleLabel(session.role)}
    >
      <CoachAthletes athletes={athletes} />
    </CoachShell>
  );
}
