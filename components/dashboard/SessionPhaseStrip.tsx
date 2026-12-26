import { dashboardCopy } from "@/components/dashboard/copy";
import { barKgForPlatform } from "@/lib/competitions/plate-loading";
import {
  LIFT_PHASE_ORDER,
  type SessionPhase,
} from "@/lib/competitions/session-phase";

const copy = dashboardCopy.sessionPage;

function stepLabel(
  platform: "women" | "men",
  lift: "snatch" | "cleanJerk",
): string {
  if (platform === "women" && lift === "snatch") return copy.phaseWomenSnatchShort;
  if (platform === "men" && lift === "snatch") return copy.phaseMenSnatchShort;
  if (platform === "women") return copy.phaseWomenCjShort;
  return copy.phaseMenCjShort;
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

  if (sessionPhase.kind === "pause") {
    if (stepKey === "pause") return "current";
    const pauseIndex = LIFT_PHASE_ORDER.findIndex(
      (spec) => spec.lift === "snatch" && spec.platform === "men",
    );
    const stepLiftIndex = LIFT_PHASE_ORDER.findIndex(
      (spec) => `${spec.platform}:${spec.lift}` === stepKey,
    );
    if (stepKey === "done") return "upcoming";
    if (stepLiftIndex >= 0 && stepLiftIndex <= pauseIndex) return "done";
    return "upcoming";
  }

  if (stepKey === "pause" || stepKey === "done") {
    const currentLiftIndex = LIFT_PHASE_ORDER.findIndex(
      (spec) => `${spec.platform}:${spec.lift}` === currentKey,
    );
    if (stepKey === "pause") {
      return currentLiftIndex > 1 ? "done" : "upcoming";
    }
    return "upcoming";
  }

  const currentLiftIndex = LIFT_PHASE_ORDER.findIndex(
    (spec) => `${spec.platform}:${spec.lift}` === currentKey,
  );
  const stepLiftIndex = LIFT_PHASE_ORDER.findIndex(
    (spec) => `${spec.platform}:${spec.lift}` === stepKey,
  );
  if (stepLiftIndex < currentLiftIndex) return "done";
  if (stepLiftIndex === currentLiftIndex) return "current";
  return "upcoming";
}

export function SessionPhaseStrip({
  sessionPhase,
}: {
  sessionPhase: SessionPhase;
}) {
  const steps = [
    ...LIFT_PHASE_ORDER.map((spec) => ({
      key: `${spec.platform}:${spec.lift}`,
      label: stepLabel(spec.platform, spec.lift),
      barKg: barKgForPlatform(spec.platform),
    })),
    { key: "pause", label: copy.phasePauseShort, barKg: null as number | null },
    { key: "done", label: copy.phaseDoneShort, barKg: null },
  ];

  return (
    <nav
      className="flex gap-1 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      aria-label={copy.phaseProgressAria}
    >
      {steps.map((step) => {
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