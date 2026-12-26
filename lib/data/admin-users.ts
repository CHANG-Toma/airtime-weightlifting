import { connection } from "next/server";
import { prisma } from "@/lib/db";

export type AdminUserRow = {
  id: string;
  name: string;
  email: string;
  role: "COACH" | "ADHERENT" | "ADMIN";
  hasPassword: boolean;
  activationPending: boolean;
};

export async function listAdminUsers(): Promise<AdminUserRow[]> {
  await connection();
  const users = await prisma.user.findMany({
    orderBy: [{ role: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      passwordHash: true,
      activationToken: true,
      activationTokenExpiresAt: true,
    },
  });

  const now = new Date();

  return users.map((user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    hasPassword: Boolean(user.passwordHash),
    activationPending: Boolean(
      user.activationToken &&
        user.activationTokenExpiresAt &&
        user.activationTokenExpiresAt > now,
    ),
  }));
}
