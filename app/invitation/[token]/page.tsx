import { acceptAthleteInvite } from "@/app/actions/invite";
import { dashboardCopy } from "@/components/dashboard/copy";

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
  await acceptAthleteInvite(token);
  return null;
}
