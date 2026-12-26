import { dashboardCopy } from "@/components/dashboard/copy";
import { barKgForPlatform } from "@/lib/competitions/plate-loading";
import {
  LIFT_PHASE_ORDER,
  type SessionPhase,
} from "@/lib/competitions/session-phase";

const copy = dashboardCopy.sessionPage;

/** Ordre affiché : Arr F → Arr H → Pause → EJ F → EJ H → Fin */
const VISUAL_STEP_KEYS = [
  `${LIFT_PHASE_ORDER[0].platform}:${LIFT_PHASE_ORDER[0].lift}`,
  `${LIFT_PHASE_ORDER[1].platform}:${LIFT_PHASE_ORDER[1].lift}`,
  "pause",
  `${LIFT_PHASE_ORDER[2].platform}:${LIFT_PHASE_ORDER[2].lift}`,
  `${LIFT_PHASE_ORDER[3].platform}:${LIFT_PHASE_ORDER[3].lift}`,
  "done",
] as const;

function stepLabel(platform: "women" | "men", lift: "snatch" | "cleanJerk"): string {
  if (platform === "women" && lift === "snatch") return copy.phaseWomenSnatchShort;
  if (platform === "men" && lift === "snatch") return copy.phaseMenSnatchShort;
  if (platform === "women") return copy.phaseWomenCjShort;
  return copy.phaseMenCjShort;
}

function stepIndex(key: string): number {
  return VISUAL_STEP_KEYS.indexOf(key as (typeof VISUAL_STEP_KEYS)[number]);
}

function stepState(
  stepKey: string,
  sessionPhase: SessionPhase,
): "done" | "current" | "upcoming" {
  const currentKey =
    sessionPhase.kind === "lift"
      ? sessionPhase.key
      : sessionPhase.kind === "pause"
        ? "pause"
        : "done";

  if (currentKey === "done") {
    return stepKey === "done" ? "current" : "done";
  }

  const currentIdx = stepIndex(currentKey);
  const stepIdx = stepIndex(stepKey);
  if (stepIdx < currentIdx) return "done";
  if (stepIdx === currentIdx) return "current";
  return "upcoming";
}

export function SessionPhaseStrip({
  sessionPhase,
}: {
  sessionPhase: SessionPhase;
}) {
  const orderedSteps = [
    {
      key: VISUAL_STEP_KEYS[0],
      label: stepLabel(LIFT_PHASE_ORDER[0].platform, LIFT_PHASE_ORDER[0].lift),
      barKg: barKgForPlatform(LIFT_PHASE_ORDER[0].platform),
    },
    {
      key: VISUAL_STEP_KEYS[1],
      label: stepLabel(LIFT_PHASE_ORDER[1].platform, LIFT_PHASE_ORDER[1].lift),
      barKg: barKgForPlatform(LIFT_PHASE_ORDER[1].platform),
    },
    { key: "pause", label: copy.phasePauseShort, barKg: null as number | null },
    {
      key: VISUAL_STEP_KEYS[3],
      label: stepLabel(LIFT_PHASE_ORDER[2].platform, LIFT_PHASE_ORDER[2].lift),
      barKg: barKgForPlatform(LIFT_PHASE_ORDER[2].platform),
    },
    {
      key: VISUAL_STEP_KEYS[4],
      label: stepLabel(LIFT_PHASE_ORDER[3].platform, LIFT_PHASE_ORDER[3].lift),
      barKg: barKgForPlatform(LIFT_PHASE_ORDER[3].platform),
    },
    { key: "done", label: copy.phaseDoneShort, barKg: null as number | null },
  ];

  return (
    <nav
      className="flex gap-1 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      aria-label={copy.phaseProgressAria}
    >
      {orderedSteps.map((step) => {
        const state = stepState(step.key, sessionPhase);
        return (
          <div
            key={step.key}
            className={`flex min-w-[4.5rem] shrink-0 flex-col items-center rounded-xl border px-2 py-2 text-center ${
              state === "current"
                ? "border-navy bg-navy text-white"
                : state === "done"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                  : "border-border bg-background text-muted"
            }`}
          >
            <span className="text-[0.65rem] font-medium uppercase leading-tight tracking-[0.06em] sm:text-xs">
              {step.label}
            </span>
            {step.barKg != null ? (
              <span
                className={`mt-0.5 text-[0.65rem] ${
                  state === "current" ? "text-white/80" : "opacity-80"
                }`}
              >
                {copy.barAxe(step.barKg)}
              </span>
            ) : null}
          </div>
        );
      })}
    </nav>
  );
}