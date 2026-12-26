import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { CompetitionSession } from "@/components/dashboard/CompetitionSession";
import { dashboardCopy } from "@/components/dashboard/copy";
import { buildJudgeSeatUrls } from "@/lib/auth/judge-token";
import { requireCoachSession } from "@/lib/auth/coach";
import { getCompetitionSession } from "@/lib/data/dashboard";

export const instant = false;

type PageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata() {
  return {
    title: dashboardCopy.sessionPage.title,
    robots: { index: false, follow: false },
  };
}

async function resolveAppOrigin() {
  const fromEnv = process.env.APP_URL?.trim();
  if (fromEnv) return fromEnv.replace(/\/$/, "");

  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (!host) return "http://localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? "http";
  return `${proto}://${host}`;
}

export default async function CompetitionSessionPage({ params }: PageProps) {
  await requireCoachSession();
  const { id } = await params;
  const data = await getCompetitionSession(id);
  if (!data) notFound();

  const origin = await resolveAppOrigin();
  const judgeSeatUrls =
    buildJudgeSeatUrls(id, origin, {
      judgeCount: data.competition.judgeCount,
    }) ?? [];

  return <CompetitionSession data={data} judgeSeatUrls={judgeSeatUrls} />;
}
