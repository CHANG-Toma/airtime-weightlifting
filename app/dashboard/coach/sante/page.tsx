import { CoachHealth } from "@/components/dashboard/CoachHealth";
import { dashboardCopy } from "@/components/dashboard/copy";
import { requireCoachSession } from "@/lib/auth/coach";
import { getCoachHealth } from "@/lib/data/dashboard";

export const instant = false;

export const metadata = {
  title: dashboardCopy.healthPage.title,
  robots: { index: false, follow: false },
};

export default async function CoachHealthPage() {
  await requireCoachSession();
  const rows = await getCoachHealth();

  return (
    <div className="flex flex-col gap-4 animate-rise">
      <div>
        <h1 className="font-display text-2xl uppercase tracking-tight text-ink">
          {dashboardCopy.healthPage.title}
        </h1>
        <p className="mt-1 text-sm text-muted">
          {dashboardCopy.healthPage.support}
        </p>
      </div>
      <CoachHealth rows={rows} />
    </div>
  );
}
