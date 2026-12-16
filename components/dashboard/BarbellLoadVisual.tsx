import { dashboardCopy } from "@/components/dashboard/copy";
import {
  computeBarbellLoad,
  countPlates,
  type LoadedPlate,
} from "@/lib/competitions/plate-loading";

function plateHeight(kg: number) {
  if (kg >= 25) return "h-16 sm:h-20";
  if (kg >= 20) return "h-14 sm:h-[4.5rem]";
  if (kg >= 15) return "h-12 sm:h-16";
  if (kg >= 10) return "h-11 sm:h-14";
  if (kg >= 5) return "h-9 sm:h-12";
  if (kg >= 2.5) return "h-8 sm:h-10";
  return "h-7 sm:h-9";
}

function plateWidth(kg: number) {
  if (kg >= 15) return "w-3.5 sm:w-4";
  if (kg >= 5) return "w-3 sm:w-3.5";
  return "w-2.5 sm:w-3";
}

function PlateDisk({ plate }: { plate: LoadedPlate }) {
  const light = plate.key === "white" || plate.key === "yellow" || plate.key === "silver";
  return (
    <div
      title={`${plate.kg} kg`}
      className={`relative ${plateWidth(plate.kg)} ${plateHeight(plate.kg)} shrink-0 rounded-sm border ${
        light ? "border-black/20" : "border-white/10"
      }`}
      style={{ backgroundColor: plate.color }}
    >
      <span
        className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center font-display text-[0.55rem] leading-none sm:text-[0.65rem]"
        style={{ color: plate.text }}
      >
        {plate.kg >= 5 ? plate.kg : ""}
      </span>
    </div>
  );
}

function Collar() {
  return (
    <div
      className="h-7 w-2 shrink-0 rounded-sm bg-gradient-to-b from-slate-300 to-slate-500 sm:h-8 sm:w-2.5"
      title="Collier 2,5 kg"
    />
  );
}

function SidePlates({
  plates,
  mirror,
}: {
  plates: LoadedPlate[];
  mirror?: boolean;
}) {
  // Près de la barre = gros disques. Côté gauche = ordre inversé.
  const ordered = mirror ? [...plates].reverse() : plates;
  return (
    <div className="flex items-center gap-0.5">
      {mirror ? <Collar /> : null}
      {ordered.map((plate, index) => (
        <PlateDisk key={`${plate.key}-${index}`} plate={plate} />
      ))}
      {!mirror ? <Collar /> : null}
    </div>
  );
}

export function BarbellLoadVisual({
  totalKg,
  compact = false,
}: {
  totalKg: number;
  compact?: boolean;
}) {
  const copy = dashboardCopy.displayBoard;
  const plan = computeBarbellLoad(totalKg);
  if (!plan) return null;

  const legend = countPlates(plan.platesPerSide);

  return (
    <div className={`flex w-full max-w-3xl flex-col items-center ${compact ? "gap-3" : "gap-4"}`}>
      <p className="font-display text-xs uppercase tracking-[0.16em] text-white/50 sm:text-sm">
        {copy.barLoad} · {copy.barLabel(plan.barKg)}
      </p>

      <div
        className="flex w-full items-center justify-center gap-1 overflow-x-auto px-2"
        role="img"
        aria-label={copy.barLoadAria(totalKg, plan.barKg)}
      >
        <SidePlates plates={plan.platesPerSide} mirror />
        <div className="relative mx-1 flex h-3 w-16 shrink-0 items-center sm:h-3.5 sm:w-28 md:w-36">
          <div className="h-full w-full rounded-full bg-gradient-to-r from-slate-400 via-slate-200 to-slate-400" />
          <span className="absolute inset-0 flex items-center justify-center font-display text-[0.6rem] text-ink/70 sm:text-xs">
            {plan.barKg}
          </span>
        </div>
        <SidePlates plates={plan.platesPerSide} />
      </div>

      {legend.length > 0 ? (
        <ul className="flex flex-wrap items-center justify-center gap-2">
          {legend.map((item) => (
            <li
              key={item.key}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-white/80"
            >
              <span
                className="size-2.5 rounded-full border border-white/20"
                style={{ backgroundColor: item.color }}
              />
              {item.count > 1 ? `${item.count}×` : ""}
              {item.kg} {copy.kg}
              <span className="text-white/40">{copy.perSide}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-xs text-white/45">{copy.barEmpty}</p>
      )}

      {!plan.exact ? (
        <p className="text-xs text-amber-300/90">{copy.barApprox}</p>
      ) : null}
    </div>
  );
}
