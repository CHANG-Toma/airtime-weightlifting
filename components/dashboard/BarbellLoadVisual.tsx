import { dashboardCopy } from "@/components/dashboard/copy";
import {
  computeBarbellLoad,
  countPlates,
  type BarPlatform,
  type LoadedPlate,
} from "@/lib/competitions/plate-loading";

function plateHeight(kg: number) {
  if (kg >= 25) return "h-[min(9rem,22vh)]";
  if (kg >= 20) return "h-[min(8rem,20vh)]";
  if (kg >= 15) return "h-[min(7rem,18vh)]";
  if (kg >= 10) return "h-[min(6.25rem,16vh)]";
  if (kg >= 5) return "h-[min(5.5rem,14vh)]";
  if (kg >= 2.5) return "h-[min(5rem,12.5vh)]";
  return "h-[min(4.5rem,11vh)]";
}

function plateWidth(kg: number) {
  if (kg >= 15) return "w-8 sm:w-9 md:w-10";
  if (kg >= 5) return "w-7 sm:w-8 md:w-9";
  if (kg >= 1) return "w-6 sm:w-7";
  return "w-5 sm:w-6";
}

function plateLabel(kg: number): string {
  return Number.isInteger(kg) ? String(kg) : String(kg);
}

function plateTextClass(kg: number) {
  if (kg >= 10) return "text-lg sm:text-xl md:text-2xl";
  if (kg >= 2.5) return "text-base sm:text-lg md:text-xl";
  return "text-sm sm:text-base md:text-lg";
}

function PlateDisk({ plate }: { plate: LoadedPlate }) {
  const light =
    plate.key === "white" ||
    plate.key === "yellow" ||
    plate.key === "silver" ||
    plate.key === "greenLite" ||
    plate.key === "whiteLite";

  return (
    <div
      title={`${plate.kg} kg`}
      className={`relative ${plateWidth(plate.kg)} ${plateHeight(plate.kg)} shrink-0 rounded-sm border ${
        light ? "border-black/30" : "border-white/25"
      }`}
      style={{ backgroundColor: plate.color }}
    >
      <span
        className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-90 whitespace-nowrap font-display font-bold leading-none tracking-tight ${plateTextClass(plate.kg)} ${
          light ? "text-ink" : "text-white"
        }`}
        style={
          light
            ? undefined
            : { textShadow: "0 1px 2px rgba(0,0,0,0.55)" }
        }
      >
        {plateLabel(plate.kg)}
      </span>
    </div>
  );
}

function SidePlates({
  plates,
  mirror,
}: {
  plates: LoadedPlate[];
  mirror?: boolean;
}) {
  if (plates.length === 0) return null;
  const ordered = mirror ? [...plates].reverse() : plates;
  return (
    <div className="flex items-center gap-1 sm:gap-1.5">
      {ordered.map((plate, index) => (
        <PlateDisk key={`${plate.key}-${index}`} plate={plate} />
      ))}
    </div>
  );
}

export function BarbellLoadVisual({
  totalKg,
  platform,
}: {
  totalKg: number;
  platform: BarPlatform;
  compact?: boolean;
}) {
  const copy = dashboardCopy.displayBoard;
  const plan = computeBarbellLoad(totalKg, platform);
  if (!plan) return null;

  const legend = countPlates(plan.platesPerSide);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-4 sm:gap-5">
      <p className="text-center font-display text-base uppercase tracking-[0.18em] text-white sm:text-lg md:text-xl">
        {copy.barLoad} · {copy.barPlatform(plan.platform, plan.barKg)}
      </p>

      <div
        className="flex w-full items-center justify-center gap-2 px-2 sm:gap-3"
        role="img"
        aria-label={copy.barLoadAria(totalKg, plan.barKg, plan.platform)}
      >
        <SidePlates plates={plan.platesPerSide} mirror />
        <div className="relative mx-1 flex h-5 w-28 shrink-0 items-center sm:h-6 sm:w-44 md:h-7 md:w-56">
          <div className="h-full w-full rounded-full bg-gradient-to-r from-slate-400 via-slate-100 to-slate-400" />
          <span className="absolute inset-0 flex items-center justify-center font-display text-base font-bold text-ink sm:text-lg">
            {plan.barKg}
          </span>
        </div>
        <SidePlates plates={plan.platesPerSide} />
      </div>

      {legend.length > 0 ? (
        <ul className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
          {legend.map((item) => (
            <li
              key={item.key}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-sm text-white sm:px-4 sm:py-2 sm:text-base md:text-lg"
            >
              <span
                className="size-3 rounded-full border border-white/30 sm:size-3.5"
                style={{ backgroundColor: item.color }}
              />
              {item.count > 1 ? `${item.count}×` : ""}
              {item.kg} {copy.kg}
              <span className="text-white/70">{copy.perSide}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-base text-white sm:text-lg">{copy.barEmpty}</p>
      )}

      {!plan.exact ? (
        <p className="text-sm text-amber-200 sm:text-base">{copy.barApprox}</p>
      ) : null}
    </div>
  );
}
