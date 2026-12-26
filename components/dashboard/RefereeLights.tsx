import { dashboardCopy } from "@/components/dashboard/copy";
import { buildJudgeLights } from "@/lib/competitions/judge-majority";

type Props = {
  ok: boolean | null;
  votes: Array<{ judgeIndex: number; success: boolean }>;
  judgeCount?: number | null;
  /** Affichage TV (gros voyants) vs console coach (compact). */
  variant?: "display" | "compact";
};

export function RefereeLights({
  ok,
  votes,
  judgeCount,
  variant = "display",
}: Props) {
  const lights = buildJudgeLights(votes, judgeCount);
  const copy = dashboardCopy.displayBoard;

  const gap =
    variant === "display"
      ? "gap-10 sm:gap-14 md:gap-16"
      : "gap-4 sm:gap-6";
  const bulb =
    variant === "display"
      ? "size-14 sm:size-20 md:size-24"
      : "size-10 sm:size-12";
  const label =
    variant === "display"
      ? "font-display text-2xl tracking-[0.14em] text-white sm:text-3xl md:text-4xl"
      : "font-display text-sm tracking-[0.12em] text-ink sm:text-base";

  return (
    <div
      className={`flex items-center justify-center ${gap}`}
      aria-label={
        ok === true
          ? copy.good
          : ok === false
            ? copy.noLift
            : copy.waiting
      }
    >
      {lights.map((light) => {
        const tone =
          light.success === true
            ? variant === "display"
              ? "bg-emerald-400 shadow-[0_0_40px_rgba(52,211,153,0.65)]"
              : "bg-emerald-500"
            : light.success === false
              ? variant === "display"
                ? "bg-red-500 shadow-[0_0_40px_rgba(239,68,68,0.65)]"
                : "bg-red-500"
              : variant === "display"
                ? "bg-white/25"
                : "bg-border";
        return (
          <div
            key={light.judgeIndex}
            className={`flex flex-col items-center ${
              variant === "display" ? "gap-3 sm:gap-4" : "gap-1.5"
            }`}
          >
            <span className={`rounded-full ${bulb} ${tone}`} />
            <span className={label}>{light.judgeIndex}</span>
          </div>
        );
      })}
    </div>
  );
}