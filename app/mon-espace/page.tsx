import type { Metadata } from "next";
import { EspaceLogin } from "@/components/auth/EspaceLogin";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { espaceCopy } from "@/content/site";

export const metadata: Metadata = {
  title: espaceCopy.title,
  description: espaceCopy.support,
  robots: { index: false, follow: false },
};

export default function MonEspacePage() {
  return (
    <>
      <SiteHeader variant="light" />
      <main className="flex flex-1 flex-col">
        <EspaceLogin />
      </main>
      <SiteFooter />
    </>
  );
}
