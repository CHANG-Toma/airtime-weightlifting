import Link from "next/link";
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
  const copy = dashboardCopy.athleteForm;

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-5 animate-rise">
      <header className="flex flex-col gap-3">
        <Link
          href="/dashboard/coach/adherents"
          className="inline-flex h-11 w-fit items-center text-sm font-medium text-navy"
        >
          ← {dashboardCopy.athleteStats.back}
        </Link>
        <div>
          <h1 className="font-display text-2xl tracking-tight text-ink">
            {copy.createTitle}
          </h1>
          <p className="mt-1 text-sm text-muted">{copy.createSupport}</p>
        </div>
      </header>
      <AthleteForm mode="create" />
    </div>
  );
}
