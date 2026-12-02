"use client";

import { useEffect, useRef, useState } from "react";
import { ScoreWorkoutBlockForm } from "@/components/dashboard/ScoreWorkoutBlockForm";
import { dashboardCopy } from "@/components/dashboard/copy";
import { labelExercise, labelExerciseEn } from "@/lib/data/dashboard";
import type { Exercise } from "@prisma/client";

export type DayCarouselBlock = {
  id: string;
  exercise: Exercise;
  pctOfMax: number;
  sets: number;
  reps: number;
  maxKg: number | null;
  targetKg: number | null;
  scoredKg: number | null;
  coachingTip: string | null;
  slotTitle: string;
  slotWhen: string;
  coachName: string;
};

type AdherentDayCarouselProps = {
  blocks: DayCarouselBlock[];
  emptyLabel: string;
};

export function AdherentDayCarousel({
  blocks,
  emptyLabel,
}: AdherentDayCarouselProps) {
  const copy = dashboardCopy.adherent;
  const scrollerRef = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    setActive(0);
    const node = scrollerRef.current;
    if (node) node.scrollTo({ left: 0 });
  }, [blocks]);

  useEffect(() => {
    const node = scrollerRef.current;
    if (!node || blocks.length === 0) return;

    const onScroll = () => {
      const children = Array.from(node.children) as HTMLElement[];
      if (children.length === 0) return;
      const mid = node.scrollLeft + node.clientWidth / 2;
      let best = 0;
      let bestDist = Number.POSITIVE_INFINITY;
      children.forEach((child, index) => {
        const center = child.offsetLeft + child.offsetWidth / 2;
        const dist = Math.abs(center - mid);
        if (dist < bestDist) {
          bestDist = dist;
          best = index;
        }
      });
      setActive(best);
    };

    node.addEventListener("scroll", onScroll, { passive: true });
    return () => node.removeEventListener("scroll", onScroll);
  }, [blocks.length]);

  if (blocks.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-border px-4 py-10 text-center text-sm text-muted">
        {emptyLabel}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3 px-1">
        <p className="text-xs tracking-[0.12em] text-muted uppercase">
          {copy.carouselHint}
        </p>
        <p className="font-display text-xs tabular-nums tracking-[0.12em] text-navy">
          {copy.carouselOf(active + 1, blocks.length)}
        </p>
      </div>

      <ul
        ref={scrollerRef}
        className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:-mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
      >
        {blocks.map((block) => (
          <li
            key={block.id}
            className="w-[min(100%,22rem)] shrink-0 snap-center sm:w-[min(100%,24rem)]"
          >
            <article className="flex h-full min-h-[17rem] flex-col rounded-3xl border border-border bg-surface p-5 shadow-[0_18px_50px_-36px_rgba(26,43,74,0.45)]">
              <p className="text-xs tracking-[0.12em] text-muted uppercase">
                {block.slotTitle}
              </p>
              <p className="mt-1 text-sm text-muted">
                {block.slotWhen} - {copy.todayCoach} {block.coachName}
              </p>

              <h3 className="mt-4 font-display text-2xl uppercase tracking-tight text-ink">
                {labelExercise(block.exercise)}
                <span className="font-normal text-muted">
                  {" "}
                  / {labelExerciseEn(block.exercise)}
                </span>
              </h3>
              <p className="mt-1 text-sm text-muted">
                {block.pctOfMax}
                {copy.blockPct} - {block.sets} × {block.reps}
                {block.maxKg != null ? ` - max ${block.maxKg} kg` : ""}
              </p>

              <div className="mt-5 flex items-end justify-between gap-3">
                <div>
                  <p className="text-xs text-muted">
                    {block.scoredKg != null
                      ? copy.blockScored
                      : copy.blockTarget}
                  </p>
                  <p className="font-display text-4xl tabular-nums leading-none text-navy">
                    {block.scoredKg ?? block.targetKg ?? "—"}
                    <span className="ml-1 text-base text-muted">{copy.kg}</span>
                  </p>
                </div>
              </div>

              {block.coachingTip ? (
                <p className="mt-4 text-sm leading-relaxed text-muted">
                  {block.coachingTip}
                </p>
              ) : null}

              <div className="mt-auto pt-4">
                {block.maxKg == null ? (
                  <p className="text-sm text-muted">{copy.noMax}</p>
                ) : (
                  <ScoreWorkoutBlockForm
                    workoutBlockId={block.id}
                    defaultWeightKg={block.targetKg}
                    scoredKg={block.scoredKg}
                  />
                )}
              </div>
            </article>
          </li>
        ))}
        <li aria-hidden className="w-2 shrink-0 snap-end sm:w-0" />
      </ul>

      {blocks.length > 1 ? (
        <div className="flex items-center justify-center gap-1.5">
          {blocks.map((block, index) => (
            <span
              key={block.id}
              className={`h-1.5 rounded-full transition-all ${
                index === active ? "w-5 bg-navy" : "w-1.5 bg-border"
              }`}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
