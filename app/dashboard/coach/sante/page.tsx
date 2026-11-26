import { CoachHealth } from "@/components/dashboard/CoachHealth";
import { CoachShell } from "@/components/dashboard/CoachShell";
import { dashboardCopy } from "@/components/dashboard/copy";
import { requireCoachSession, roleLabel } from "@/lib/auth/coach";
import { getCoachHealth } from "@/lib/data/dashboard";

export const instant = false;

export const metadata = {
  title: dashboardCopy.healthPage.title,
  robots: { index: false, follow: false },
};

export default async function CoachHealthPage() {
  const session = await requireCoachSession();
  const rows = await getCoachHealth();

  return (
    <CoachShell
      title={dashboardCopy.healthPage.title}
      support={dashboardCopy.healthPage.support}
      userName={session.name}
      roleLabel={roleLabel(session.role)}
    >
      <CoachHealth rows={rows} />
    </CoachShell>
  );
}
