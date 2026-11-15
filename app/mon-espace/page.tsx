import type { Metadata } from "next";
import { EspaceLogin } from "@/components/auth/EspaceLogin";
import { espaceCopy } from "@/content/site";

export const metadata: Metadata = { title: espaceCopy.title, description: espaceCopy.support, robots: { index: false, follow: false } };

export default function MonEspacePage() {
  return (
    <main className="flex flex-1 flex-col">
      <EspaceLogin />
    </main>
  );
}
