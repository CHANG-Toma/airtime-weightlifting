import { CoachOverview } from "@/components/dashboard/CoachOverview";
import { CoachShell } from "@/components/dashboard/CoachShell";
import { dashboardCopy } from "@/components/dashboard/copy";
import { requireCoachSession, roleLabel } from "@/lib/auth/coach";
import { getCoachOverview } from "@/lib/data/dashboard";

export const instant = false;

export const metadata = {
  title: dashboardCopy.overview.title,
  robots: { index: false, follow: false },
};

export default async function CoachDashboardPage() {
  const session = await requireCoachSession();
  const data = await getCoachOverview();

  return (
    <CoachShell
      title={dashboardCopy.overview.title}
      support={dashboardCopy.overview.support}
      userName={session.name}
      roleLabel={roleLabel(session.role)}
    >
      <CoachOverview data={data} userName={session.name} />
    </CoachShell>
  );
}
