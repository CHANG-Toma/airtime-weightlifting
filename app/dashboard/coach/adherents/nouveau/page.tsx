import { AthleteForm } from "@/components/dashboard/AthleteForm";
import { dashboardCopy } from "@/components/dashboard/copy";
import { requireCoachSession } from "@/lib/auth/coach";

export const instant = false;

export const metadata = {
  title: dashboardCopy.athleteForm.createTitle,
  robots: { index: false, follow: false },
};

export default async function NewAthletePage() {
  await requireCoachSession();

  return (
    <div className="flex flex-col gap-4 animate-rise">
      <div>
        <h1 className="font-display text-2xl uppercase tracking-tight text-ink">
          {dashboardCopy.athleteForm.createTitle}
        </h1>
        <p className="mt-1 text-sm text-muted">
          {dashboardCopy.athleteForm.createSupport}
        </p>
      </div>
      <AthleteForm mode="create" />
    </div>
  );
}
