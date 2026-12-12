"use server";

import { Role } from "@prisma/client";
import { redirect } from "next/navigation";
import { isDemoLoginEnabled } from "@/lib/auth/demo";
import { clearDemoSession, setDemoSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db";

const DEMO_EMAILS = {
  adherent: "adherent@airtime.local",
  coach: "coach@airtime.local",
  box: "box@airtime.local",
} as const;

export async function loginAsDemo(kind: "adherent" | "coach" | "box") {
  if (!isDemoLoginEnabled()) {
    throw new Error("Connexion démo désactivée.");
  }

  const email = DEMO_EMAILS[kind];
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new Error(`User démo introuvable: ${email}. Lance npm run db:seed.`);
  }

  await setDemoSession(user.id, user.role);

  if (user.role === Role.ADHERENT || user.role === Role.BOX) {
    redirect("/dashboard/adherent");
  }
  redirect("/dashboard/coach");
}

export async function logoutDemo() {
  await clearDemoSession();
  redirect("/mon-espace");
}
