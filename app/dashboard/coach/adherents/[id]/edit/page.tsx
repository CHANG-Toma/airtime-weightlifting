import Link from "next/link";
import { notFound } from "next/navigation";
import { Role } from "@prisma/client";
import { AthleteForm } from "@/components/dashboard/AthleteForm";
import { dashboardCopy } from "@/components/dashboard/copy";
import { requireCoachSession } from "@/lib/auth/coach";
import { prisma } from "@/lib/db";

export const instant = false;

export const metadata = {
  title: dashboardCopy.athleteForm.editTitle,
  robots: { index: false, follow: false },
};

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditAthletePage({ params }: PageProps) {
  await requireCoachSession();
  const { id } = await params;

  const athlete = await prisma.user.findFirst({
    where: { id, role: Role.ADHERENT },
    include: { profile: true },
  });
  if (!athlete) notFound();

  const copy = dashboardCopy.athleteForm;

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-5 animate-rise">
      <header className="flex flex-col gap-3">
        <Link
          href={`/dashboard/coach/adherents/${athlete.id}`}
          className="inline-flex h-11 w-fit items-center text-sm font-medium text-navy"
        >
          ← {copy.backProfile}
        </Link>
        <div>
          <h1 className="font-display text-2xl tracking-tight text-ink">
            {athlete.name}
          </h1>
          <p className="mt-1 text-sm text-muted">{copy.editSupport}</p>
        </div>
      </header>
      <AthleteForm
        mode="edit"
        initial={{
          id: athlete.id,
          name: athlete.name,
          email: athlete.email,
          birthDate: athlete.profile?.birthDate,
          weightCategory: athlete.profile?.weightCategory,
          ffhmLicence: athlete.profile?.ffhmLicence,
          guardianContact: athlete.profile?.guardianContact,
          healthAttestationType: athlete.profile?.healthAttestationType,
          healthAttestationExpiresAt:
            athlete.profile?.healthAttestationExpiresAt,
          membershipExpiresAt: athlete.profile?.membershipExpiresAt,
          membershipPaid: athlete.profile?.membershipPaid,
          bodyWeightKg: athlete.profile?.bodyWeightKg,
        }}
      />
    </div>
  );
}
