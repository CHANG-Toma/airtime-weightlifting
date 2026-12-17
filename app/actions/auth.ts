"use server";

import { Role } from "@prisma/client";
import { redirect } from "next/navigation";
import { isDemoLoginEnabled } from "@/lib/auth/demo";
import { clearDemoSession, setDemoSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { checkRateLimit, pruneRateLimitBuckets } from "@/lib/security/rate-limit";

const DEMO_EMAILS = {
  adherent: "adherent@airtime.local",
  coach: "coach@airtime.local",
} as const;

export async function loginAsDemo(kind: "adherent" | "coach") {
  if (!isDemoLoginEnabled()) {
    throw new Error("Connexion démo désactivée.");
  }

  pruneRateLimitBuckets();
  const limited = checkRateLimit(`demo-login:${kind}`, 20, 60_000);
  if (!limited.ok) {
    throw new Error("Trop de tentatives. Réessaie dans un instant.");
  }

  if (kind !== "adherent" && kind !== "coach") {
    throw new Error("Connexion impossible.");
  }

  const email = DEMO_EMAILS[kind];
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    // Message générique : ne pas exposer l’email seed.
    throw new Error("Connexion impossible. Vérifie le seed local.");
  }

  await setDemoSession(user.id);

  if (user.role === Role.ADHERENT) {
    redirect("/dashboard/adherent");
  }
  redirect("/dashboard/coach");
}

export async function logoutDemo() {
  await clearDemoSession();
  redirect("/mon-espace");
}
