import { dashboardCopy } from "@/components/dashboard/copy";
import {
  computeBarbellLoad,
  countPlates,
  type BarPlatform,
  type LoadedPlate,
} from "@/lib/competitions/plate-loading";

type SizeMode = "tv" | "compact";

function plateHeight(kg: number, mode: SizeMode) {
  if (mode === "tv") {
    if (kg >= 25) return "h-28 md:h-36";
    if (kg >= 20) return "h-24 md:h-32";
    if (kg >= 15) return "h-20 md:h-28";
    if (kg >= 10) return "h-[4.5rem] md:h-24";
    if (kg >= 5) return "h-16 md:h-20";
    if (kg >= 2.5) return "h-14 md:h-16";
    if (kg >= 1) return "h-12 md:h-14";
    return "h-11 md:h-12";
  }
  if (kg >= 25) return "h-20 sm:h-24";
  if (kg >= 20) return "h-[4.5rem] sm:h-20";
  if (kg >= 15) return "h-16 sm:h-[4.5rem]";
  if (kg >= 10) return "h-14 sm:h-16";
  if (kg >= 5) return "h-12 sm:h-14";
  if (kg >= 2.5) return "h-10 sm:h-12";
  if (kg >= 1) return "h-9 sm:h-11";
  return "h-8 sm:h-10";
}

function plateWidth(kg: number, mode: SizeMode) {
  if (mode === "tv") {
    if (kg >= 15) return "w-7 md:w-8";
    if (kg >= 5) return "w-6 md:w-7";
    if (kg >= 1) return "w-5 md:w-6";
    return "w-4 md:w-5";
  }
  if (kg >= 15) return "w-5 sm:w-6";
  if (kg >= 5) return "w-4 sm:w-5";
  if (kg >= 1) return "w-3.5 sm:w-4";
  return "w-3 sm:w-3.5";
}

function plateLabel(kg: number): string {
  return Number.isInteger(kg) ? String(kg) : String(kg);
}

function plateTextClass(kg: number, mode: SizeMode) {
  if (mode === "tv") {
    if (kg >= 10) return "text-base md:text-lg";
    if (kg >= 2.5) return "text-sm md:text-base";
    return "text-xs md:text-sm";
  }
  if (kg >= 10) return "text-sm";
  if (kg >= 2.5) return "text-xs";
  return "text-[0.65rem]";
}

function PlateDisk({
  plate,
  mode,
}: {
  plate: LoadedPlate;
  mode: SizeMode;
}) {
  const light =
    plate.key === "white" ||
    plate.key === "yellow" ||
    plate.key === "silver" ||
    plate.key === "greenLite" ||
    plate.key === "whiteLite";

  return (
    <div
      title={`${plate.kg} kg`}
      className={`relative ${plateWidth(plate.kg, mode)} ${plateHeight(plate.kg, mode)} shrink-0 overflow-visible rounded-sm border ${
        light ? "border-black/25" : "border-white/15"
      }`}
      style={{ backgroundColor: plate.color }}
    >
      {/* Texte tourné : lisible sur la tranche, sans être coupé. */}
      <span
        className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-90 whitespace-nowrap font-display font-semibold leading-none tracking-tight ${plateTextClass(plate.kg, mode)}`}
        style={{ color: plate.text }}
      >
        {plateLabel(plate.kg)}
      </span>
    </div>
  );
}

function SidePlates({
  plates,
  mirror,
  mode,
}: {
  plates: LoadedPlate[];
  mirror?: boolean;
  mode: SizeMode;
}) {
  if (plates.length === 0) return null;
  const ordered = mirror ? [...plates].reverse() : plates;
  return (
    <div className={`flex items-center ${mode === "tv" ? "gap-1" : "gap-0.5"}`}>
      {ordered.map((plate, index) => (
        <PlateDisk key={`${plate.key}-${index}`} plate={plate} mode={mode} />
      ))}
    </div>
  );
}

export function BarbellLoadVisual({
  totalKg,
  platform,
  compact = false,
}: {
  totalKg: number;
  platform: BarPlatform;
  compact?: boolean;
}) {
  const copy = dashboardCopy.displayBoard;
  const plan = computeBarbellLoad(totalKg, platform);
  if (!plan) return null;

  const mode: SizeMode = compact ? "compact" : "tv";
  const legend = countPlates(plan.platesPerSide);

  return (
    <div
      className={`flex w-full flex-col items-center ${
        compact ? "max-w-4xl gap-4" : "max-w-6xl gap-6 md:gap-8"
      }`}
    >
      <p
        className={`font-display uppercase tracking-[0.16em] text-white/55 ${
          compact ? "text-sm sm:text-base" : "text-base md:text-xl"
        }`}
      >
        {copy.barLoad} · {copy.barPlatform(plan.platform, plan.barKg)}
      </p>

      <div
        className={`flex w-full items-center justify-center overflow-x-auto px-2 ${
          compact ? "gap-1.5" : "gap-2 md:gap-3"
        }`}
        role="img"
        aria-label={copy.barLoadAria(totalKg, plan.barKg, plan.platform)}
      >
        <SidePlates plates={plan.platesPerSide} mirror mode={mode} />
        <div
          className={`relative flex shrink-0 items-center ${
            compact
              ? "mx-1.5 h-4 w-24 sm:h-5 sm:w-36"
              : "mx-2 h-5 w-28 sm:h-6 sm:w-44 md:h-7 md:w-56"
          }`}
        >
          <div className="h-full w-full rounded-full bg-gradient-to-r from-slate-400 via-slate-200 to-slate-400 shadow-sm" />
          <span
            className={`absolute inset-0 flex items-center justify-center font-display font-semibold text-ink/75 ${
              compact ? "text-sm" : "text-base md:text-lg"
            }`}
          >
            {plan.barKg}
          </span>
        </div>
        <SidePlates plates={plan.platesPerSide} mode={mode} />
      </div>

      {legend.length > 0 ? (
        <ul
          className={`flex flex-wrap items-center justify-center ${
            compact ? "gap-2" : "gap-3"
          }`}
        >
          {legend.map((item) => (
            <li
              key={item.key}
              className={`inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 text-white/85 ${
                compact
                  ? "px-3 py-1.5 text-sm"
                  : "px-4 py-2 text-base md:text-lg"
              }`}
            >
              <span
                className={`rounded-full border border-white/20 ${
                  compact ? "size-3" : "size-3.5"
                }`}
                style={{ backgroundColor: item.color }}
              />
              {item.count > 1 ? `${item.count}×` : ""}
              {item.kg} {copy.kg}
              <span className="text-white/40">{copy.perSide}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className={compact ? "text-sm text-white/45" : "text-base text-white/45"}>
          {copy.barEmpty}
        </p>
      )}

      {!plan.exact ? (
        <p
          className={
            compact ? "text-sm text-amber-300/90" : "text-base text-amber-300/90"
          }
        >
          {copy.barApprox}
        </p>
      ) : null}
    </div>
  );
}
