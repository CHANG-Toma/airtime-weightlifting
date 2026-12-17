import { AcceptInviteForm } from "@/components/auth/AcceptInviteForm";
import { dashboardCopy } from "@/components/dashboard/copy";
import { peekAthleteInvite } from "@/app/actions/invite";

export const instant = false;

export const metadata = {
  title: dashboardCopy.inviteAccept.title,
  robots: { index: false, follow: false },
};

type PageProps = {
  params: Promise<{ token: string }>;
};

export default async function InvitationPage({ params }: PageProps) {
  const { token } = await params;
  const peek = await peekAthleteInvite(token);

  return <AcceptInviteForm token={token} valid={peek.valid} />;
}
