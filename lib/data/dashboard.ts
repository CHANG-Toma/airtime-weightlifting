import { Exercise, Role } from "@prisma/client";
import { prisma } from "@/lib/db";

export const exerciseLabels: Record<Exercise, string> = {
  SNATCH: "Arraché",
  CLEAN_AND_JERK: "Épaulé-jeté",
  FRONT_SQUAT: "Squat avant",
  BACK_SQUAT: "Squat arrière",
  OTHER: "Autre",
};

export async function getAdherentDashboard(userId: string) {
  const [user, records, sessions] = await Promise.all([
    prisma.user.findUniqueOrThrow({
      where: { id: userId },
      include: { profile: true },
    }),
    prisma.personalRecord.findMany({
      where: { userId },
      orderBy: { achievedAt: "desc" },
      take: 6,
    }),
    prisma.trainingSession.findMany({
      where: { userId },
      include: { sets: true },
      orderBy: { date: "desc" },
      take: 5,
    }),
  ]);

  return { user, records, sessions };
}

export async function getCoachDashboard() {
  const [athletes, recentSessions] = await Promise.all([
    prisma.user.findMany({
      where: { role: Role.ADHERENT },
      include: { profile: true },
      orderBy: { name: "asc" },
    }),
    prisma.trainingSession.findMany({
      include: {
        user: { select: { id: true, name: true } },
        sets: true,
      },
      orderBy: { date: "desc" },
      take: 8,
    }),
  ]);

  const soon = new Date();
  soon.setDate(soon.getDate() + 45);

  const alerts = athletes.filter((athlete) => {
    const expires = athlete.profile?.healthAttestationExpiresAt;
    return expires != null && expires <= soon;
  });

  return { athletes, recentSessions, alerts };
}
