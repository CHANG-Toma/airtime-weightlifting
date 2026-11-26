import { notFound } from "next/navigation";
import { Role } from "@prisma/client";
import { AthleteForm } from "@/components/dashboard/AthleteForm";
import { CoachShell } from "@/components/dashboard/CoachShell";
import { dashboardCopy } from "@/components/dashboard/copy";
import { requireCoachSession, roleLabel } from "@/lib/auth/coach";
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
  const session = await requireCoachSession();
  const { id } = await params;

  const athlete = await prisma.user.findFirst({
    where: { id, role: Role.ADHERENT },
    include: { profile: true },
  });
  if (!athlete) notFound();

  return (
    <CoachShell
      title={dashboardCopy.athleteForm.editTitle}
      support={dashboardCopy.athleteForm.editSupport}
      userName={session.name}
      roleLabel={roleLabel(session.role)}
    >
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
          bodyWeightKg: athlete.profile?.bodyWeightKg,
        }}
      />
    </CoachShell>
  );
}
