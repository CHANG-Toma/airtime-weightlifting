import { redirect } from "next/navigation";

/** Ancienne URL « palmarès » → compétition. */
export default function AdherentPalmaresRedirectPage() {
  redirect("/dashboard/adherent/competitions");
}
