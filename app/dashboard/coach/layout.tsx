import type { ReactNode } from "react";

export const instant = false;

export default function CoachLayout({ children }: { children: ReactNode }) {
  return <main className="min-h-dvh">{children}</main>;
}
