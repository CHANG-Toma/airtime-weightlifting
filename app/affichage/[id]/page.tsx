import { notFound } from "next/navigation";
import { CompetitionDisplayBoard } from "@/components/dashboard/CompetitionDisplayBoard";
import { dashboardCopy } from "@/components/dashboard/copy";
import { getCompetitionDisplay } from "@/lib/data/dashboard";

export const instant = false;

type PageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  const data = await getCompetitionDisplay(id);
  return {
    title: data
      ? `${dashboardCopy.displayBoard.title} · ${data.competition.name}`
      : dashboardCopy.displayBoard.title,
    robots: { index: false, follow: false },
  };
}

export default async function CompetitionDisplayPage({ params }: PageProps) {
  const { id } = await params;
  const data = await getCompetitionDisplay(id);
  if (!data) notFound();
  return <CompetitionDisplayBoard data={data} />;
}
