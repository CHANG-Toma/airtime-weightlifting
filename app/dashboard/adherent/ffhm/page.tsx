import { AdherentFfhm } from "@/components/dashboard/AdherentFfhm";
import { dashboardCopy } from "@/components/dashboard/copy";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import {
  getFfhmCategoriesReference,
  getFfhmMinimaReference,
} from "@/lib/data/ffhm-reference";
import { buildLiftMarks } from "@/lib/analysis/competence";

export const instant = false;

export const metadata = {
  title: dashboardCopy.adherent.ffhmPageTitle,
  robots: { index: false, follow: false },
};

export default async function AdherentFfhmPage() {
  const session = await getSession();
  if (!session) return null;

  const [categories, minima, profile, records] = await Promise.all([
    getFfhmCategoriesReference(),
    getFfhmMinimaReference(),
    prisma.athleteProfile.findUnique({
      where: { userId: session.id },
      select: {
        birthDate: true,
        bodyWeightKg: true,
        weightCategory: true,
      },
    }),
    prisma.personalRecord.findMany({
      where: { userId: session.id },
      select: { exercise: true, weightKg: true },
    }),
  ]);

  const lifts = buildLiftMarks(records);

  // Démo Léa = féminin ; sinon masculin par défaut jusqu'à un champ genre en fiche.
  const initialGender =
    session.email === "adherent@airtime.local" ? "Féminin" : "Masculin";

  return (
    <AdherentFfhm
      categories={categories}
      minima={minima}
      athleteTotalKg={lifts.total}
      initialGender={initialGender}
      initialBirthYear={
        profile?.birthDate ? profile.birthDate.getFullYear() : null
      }
      initialBodyWeightKg={profile?.bodyWeightKg ?? null}
      initialWeightCategory={profile?.weightCategory ?? null}
    />
  );
}
