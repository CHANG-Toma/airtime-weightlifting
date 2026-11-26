import { AthleteForm } from "@/components/dashboard/AthleteForm";
import { CoachShell } from "@/components/dashboard/CoachShell";
import { dashboardCopy } from "@/components/dashboard/copy";
import { requireCoachSession, roleLabel } from "@/lib/auth/coach";

export const instant = false;

export const metadata = {
  title: dashboardCopy.athleteForm.createTitle,
  robots: { index: false, follow: false },
};

export default async function NewAthletePage() {
  const session = await requireCoachSession();

  return (
    <CoachShell
      title={dashboardCopy.athleteForm.createTitle}
      support={dashboardCopy.athleteForm.createSupport}
      userName={session.name}
      roleLabel={roleLabel(session.role)}
    >
      <AthleteForm mode="create" />
    </CoachShell>
  );
}
