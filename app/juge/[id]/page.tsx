import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { JudgePad } from "@/components/dashboard/JudgePad";
import { dashboardCopy } from "@/components/dashboard/copy";
import {
  JUDGE_COOKIE,
  verifyJudgeSeatToken,
  type JudgeSlot,
} from "@/lib/auth/judge-token";
import { resolveSessionSecret } from "@/lib/auth/session-token";
import { getCompetitionJudgePanel } from "@/lib/data/dashboard";

export const instant = false;

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ seat?: string; t?: string }>;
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

function seatFromCookie(
  competitionId: string,
  cookieValue: string | undefined,
): JudgeSlot | null {
  const secret = resolveSessionSecret();
  if (!secret || !cookieValue) return null;
  const parsed = verifyJudgeSeatToken(cookieValue, secret);
  if (!parsed || parsed.competitionId !== competitionId) return null;
  return parsed.judgeIndex;
}

export default async function JudgePadPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const query = await searchParams;
  const data = await getCompetitionJudgePanel(id);
  if (!data) notFound();

  const jar = await cookies();
  const claimedSeat = seatFromCookie(id, jar.get(JUDGE_COOKIE)?.value);

  const seatRaw = Number(query.seat);
  const claimToken = typeof query.t === "string" ? query.t : "";
  const claimSeat =
    seatRaw === 1 || seatRaw === 2 || seatRaw === 3
      ? (seatRaw as JudgeSlot)
      : null;

  return (
    <JudgePad
      competitionId={id}
      data={data}
      claimedSeat={claimedSeat}
      claimSeat={claimSeat}
      claimToken={claimToken}
    />
  );
}
