import { permanentRedirect } from "next/navigation";

export default function AdminLegacyDashboardPage() {
  permanentRedirect("/dashboard/coach/comptes");
}