import { notFound } from "next/navigation";
import { JudgePad } from "@/components/dashboard/JudgePad";
import { dashboardCopy } from "@/components/dashboard/copy";
import { getCompetitionJudgePanel } from "@/lib/data/dashboard";

export const instant = false;

type PageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  const data = await getCompetitionJudgePanel(id);
  return {
    title: data
      ? `${dashboardCopy.judgePad.title} · ${data.competition.name}`
      : dashboardCopy.judgePad.title,
    robots: { index: false, follow: false },
  };
}

export default async function JudgePadPage({ params }: PageProps) {
  const { id } = await params;
  const data = await getCompetitionJudgePanel(id);
  if (!data) notFound();
  return <JudgePad competitionId={id} data={data} />;
}
