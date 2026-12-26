"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { isDemoLoginEnabled } from "@/lib/auth/demo";
import {
  GENERIC_LOGIN_ERROR,
  dashboardPathForRole,
  normalizeLoginEmail,
  verifyPasswordLogin,
} from "@/lib/auth/password-login";
import { clearDemoSession, setDemoSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { checkRateLimit, pruneRateLimitBuckets } from "@/lib/security/rate-limit";

const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(256),
});

export type PasswordLoginState = {
  ok: boolean;
  message: string;
};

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
    throw new Error("Connexion impossible. Vérifie le seed local.");
  }

  await setDemoSession(user.id);
  redirect(dashboardPathForRole(user.role));
}

export async function logoutDemo() {
  await clearDemoSession();
  redirect("/mon-espace");
}

export async function loginWithPassword(
  _prev: PasswordLoginState | null,
  formData: FormData,
): Promise<PasswordLoginState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  const email = parsed.success
    ? normalizeLoginEmail(parsed.data.email)
    : normalizeLoginEmail(String(formData.get("email") ?? ""));

  pruneRateLimitBuckets();
  const headerStore = await headers();
  const forwarded = headerStore.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwarded || headerStore.get("x-real-ip")?.trim() || "unknown";
  const limitedIp = checkRateLimit(`login-ip:${ip}`, 30, 60_000);
  const limited = checkRateLimit(`login:${email || "unknown"}`, 10, 60_000);
  if (!limitedIp.ok || !limited.ok) {
    return {
      ok: false,
      message: "Trop de tentatives. Réessaie dans un instant.",
    };
  }

  if (!parsed.success) {
    return { ok: false, message: GENERIC_LOGIN_ERROR };
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, role: true, passwordHash: true },
  });

  const valid = await verifyPasswordLogin(parsed.data.password, user);
  if (!valid || !user) {
    return { ok: false, message: GENERIC_LOGIN_ERROR };
  }

  await setDemoSession(user.id);
  redirect(dashboardPathForRole(user.role));
}

/** @deprecated Alias conservé pour les imports existants */
export const loginCoachWithPassword = loginWithPassword;
export type CoachPasswordLoginState = PasswordLoginState;