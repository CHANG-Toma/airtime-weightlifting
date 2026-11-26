import { CoachOverview } from "@/components/dashboard/CoachOverview";
import { CoachShell } from "@/components/dashboard/CoachShell";
import { dashboardCopy } from "@/components/dashboard/copy";
import { requireCoachSession, roleLabel } from "@/lib/auth/coach";

export const instant = false;

export const metadata = {
  title: dashboardCopy.overview.title,
  robots: { index: false, follow: false },
};

export default async function CoachDashboardPage() {
  const session = await requireCoachSession();

  return (
    <CoachShell
      title={dashboardCopy.overview.title}
      userName={session.name}
      roleLabel={roleLabel(session.role)}
    >
      <CoachOverview userName={session.name} />
    </CoachShell>
  );
}
