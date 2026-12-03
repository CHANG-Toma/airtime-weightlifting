import { AdherentFfhm } from "@/components/dashboard/AdherentFfhm";
import { dashboardCopy } from "@/components/dashboard/copy";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { getFfhmCategoriesReference } from "@/lib/data/ffhm-reference";

export const instant = false;

export const metadata = {
  title: dashboardCopy.adherent.ffhmPageTitle,
  robots: { index: false, follow: false },
};

export default async function AdherentFfhmPage() {
  const session = await getSession();
  if (!session) return null;

  const [categories, profile] = await Promise.all([
    getFfhmCategoriesReference(),
    prisma.athleteProfile.findUnique({
      where: { userId: session.id },
      select: { weightCategory: true },
    }),
  ]);

  return (
    <AdherentFfhm
      categories={categories}
      highlightedWeight={profile?.weightCategory ?? null}
    />
  );
}
