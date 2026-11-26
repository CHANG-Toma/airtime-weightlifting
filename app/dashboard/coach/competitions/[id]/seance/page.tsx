import { notFound } from "next/navigation";
import { CompetitionSession } from "@/components/dashboard/CompetitionSession";
import { CoachShell } from "@/components/dashboard/CoachShell";
import { dashboardCopy } from "@/components/dashboard/copy";
import { requireCoachSession, roleLabel } from "@/lib/auth/coach";
import { getCompetitionSession } from "@/lib/data/dashboard";

export const instant = false;

type PageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  const data = await getCompetitionSession(id);
  return {
    title: data
      ? `${dashboardCopy.sessionPage.title} · ${data.competition.name}`
      : dashboardCopy.sessionPage.title,
    robots: { index: false, follow: false },
  };
}

export default async function CompetitionSessionPage({ params }: PageProps) {
  const session = await requireCoachSession();
  const { id } = await params;
  const data = await getCompetitionSession(id);
  if (!data) notFound();

  return (
    <CoachShell
      title={dashboardCopy.sessionPage.title}
      support={dashboardCopy.sessionPage.support}
      userName={session.name}
      roleLabel={roleLabel(session.role)}
    >
      <CompetitionSession data={data} />
    </CoachShell>
  );
}
