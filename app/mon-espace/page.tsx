import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { EspaceLogin } from "@/components/auth/EspaceLogin";
import { espaceCopy } from "@/components/auth/copy";
import { getSession } from "@/lib/auth/session";

export const instant = false;

export const metadata: Metadata = {
  title: espaceCopy.title,
  description: espaceCopy.support,
  robots: { index: false, follow: false },
};

export default async function MonEspacePage() {
  const session = await getSession();
  if (session?.role === Role.ADHERENT || session?.role === Role.BOX) {
    redirect("/dashboard/adherent");
  }
  if (session) redirect("/dashboard/coach");

  return (
    <main className="flex flex-1 flex-col">
      <EspaceLogin />
    </main>
  );
}
