import type { ReactNode } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { requireAdminSession } from "@/lib/auth/admin";

export const instant = false;

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await requireAdminSession();

  return (
    <main className="flex min-h-dvh flex-1 flex-col">
      <AdminShell userName={session.name}>{children}</AdminShell>
    </main>
  );
}